#!/usr/bin/env python3
"""
Melalitube APK Builder & Optimizer — by Adhi

Takes an unmodified TizenTube Cobalt ARM APK (`cobalt-arm.apk`), applies:
  1. Rebranding to "Melalitube" (app label, package ID `com.adhi.melalitube`,
     FileProvider authority, icons, Android TV banners, splash logo)
  2. Binary userscript URL patching in `libchrobalt.so` (exact byte-length
     replacement pointing to `cdn.jsdelivr.net/gh/asepatauadhi/melalitube/dist/melali.js`)
  3. Safe APK size optimization:
       - Enables `android:extractNativeLibs="true"` and disables `android:debuggable`
       - Deflate-9 compresses native `.so` libraries (~25+ MB saved!) and `.dex`/XMLs
       - Keeps `resources.arsc`, `assets/icudtl.dat`, `assets/cobalt_shell.pak`, and
         `assets/fonts/fonts.xml` uncompressed & 4-byte aligned for Android 7–16 & Cobalt
       - Optimizes replacement PNG icons/banners
  4. `zipalign -p 4` and `apksigner` v1/v2/v3 signing
"""

import argparse
import io
import math
import os
import shutil
import struct
import subprocess
import sys
import tempfile
import zipfile
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# Exact-length replacements inside libchrobalt.so
SO_PATCHES = [
    (
        b"https://cdn.jsdelivr.net/npm/@foxreis/tizentube/dist/userScript.js?v=",
        b"https://cdn.jsdelivr.net/gh/asepatauadhi/melalitube/dist/melali.js?v=",
    ),
    (
        b"https://cdn.jsdelivr.net/npm/@foxreis/tizentube/dist/userScript.js",
        b"https://cdn.jsdelivr.net/gh/asepatauadhi/melalitube/dist/melali.js",
    ),
    (
        b"TizenTube userscript will not be loaded.",
        b"Melalitube userscript cannot be loaded. ",
    ),
]

# Files that MUST remain STORED (uncompressed) for Android 11+ & Cobalt mmap/openFd
MUST_STORE_PATHS = {
    "resources.arsc",
    "assets/icudtl.dat",
    "assets/cobalt_shell.pak",
    "assets/fonts/fonts.xml",
}

ALREADY_COMPRESSED_EXTS = (".png", ".jpg", ".jpeg", ".webp", ".ogg", ".mp3", ".mp4")

# Android binary XML constants
RES_STRING_POOL_TYPE = 0x0001
RES_XML_TYPE = 0x0003
RES_XML_START_NAMESPACE_TYPE = 0x0100
RES_XML_END_NAMESPACE_TYPE = 0x0101
RES_XML_START_ELEMENT_TYPE = 0x0102
RES_XML_END_ELEMENT_TYPE = 0x0103
RES_XML_CDATA_TYPE = 0x0104
RES_XML_RESOURCE_MAP_TYPE = 0x0180

UTF8_FLAG = 0x0100
TYPE_STRING = 0x03
TYPE_INT_BOOLEAN = 0x12

ATTR_DEBUGGABLE_ID = 0x0101000F
ATTR_EXTRACT_NATIVE_LIBS_ID = 0x010104EA
ANDROID_NS_URI = "http://schemas.android.com/apk/res/android"


# =============================================================================
# 1. Logo, Icon & TV Banner Asset Generation
# =============================================================================

def find_font(size: int, bold: bool = True):
    candidates = (
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
            "/system/fonts/Roboto-Bold.ttf",
            "/system/fonts/DroidSans-Bold.ttf",
        ]
        if bold
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "/system/fonts/Roboto-Regular.ttf",
            "/system/fonts/DroidSans.ttf",
        ]
    )
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default()


def extract_clean_logo(source_path: str) -> Image.Image:
    """
    Extract the red rounded-rectangle Melalitube M-play emblem cleanly onto a
    transparent RGBA background with anti-aliased edges and no black halo.
    """
    src = Image.open(source_path).convert("RGB")
    w, h = src.size
    px = src.load()
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    opx = out.load()

    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            lum = max(r, g, b)
            if lum <= 28:
                continue
            elif lum >= 110:
                opx[x, y] = (r, g, b, 255)
            else:
                # Smooth anti-aliased edge with crisp red de-halo (no dark rim)
                alpha = int(round((lum - 28) / (110 - 28) * 255))
                if r > g * 2 and r > b * 2:
                    opx[x, y] = (255, 0, 0, alpha)
                else:
                    scale = 255.0 / max(alpha, 1)
                    opx[x, y] = (
                        min(255, int(r * scale)),
                        min(255, int(g * scale)),
                        min(255, int(b * scale)),
                        alpha,
                    )

    bbox = out.getbbox()
    if bbox:
        out = out.crop(bbox)
    return out


def make_gradient_bg(w: int, h: int, top_left=(10, 11, 20), bottom_right=(28, 8, 16)) -> Image.Image:
    bg = Image.new("RGBA", (w, h))
    px = bg.load()
    for y in range(h):
        ty = y / max(h - 1, 1)
        for x in range(w):
            tx = x / max(w - 1, 1)
            t = 0.55 * tx + 0.45 * ty
            r = int(top_left[0] * (1 - t) + bottom_right[0] * t)
            g = int(top_left[1] * (1 - t) + bottom_right[1] * t)
            b = int(top_left[2] * (1 - t) + bottom_right[2] * t)
            px[x, y] = (r, g, b, 255)

    # Soft crimson radial glow behind center/left
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    cx, cy = int(w * 0.38), int(h * 0.48)
    rad = int(max(w, h) * 0.42)
    gdraw.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=(255, 24, 48, 52))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=max(8, min(w, h) // 8)))
    return Image.alpha_composite(bg, glow)


def render_app_icon(logo_rgba: Image.Image, size: int) -> bytes:
    """Render high-res square app icon and downsample cleanly."""
    hi = max(512, size * 2)
    canvas = make_gradient_bg(hi, hi, (10, 11, 18), (30, 8, 15))

    # Subtle glowing halo centered behind icon
    glow = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    r = int(hi * 0.36)
    gd.ellipse((hi // 2 - r, hi // 2 - r, hi // 2 + r, hi // 2 + r), fill=(255, 16, 36, 70))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=hi // 10))
    canvas = Image.alpha_composite(canvas, glow)

    # Fit logo nicely inside 78% of square width
    target_w = int(hi * 0.78)
    scale = target_w / logo_rgba.width
    target_h = int(logo_rgba.height * scale)
    resized = logo_rgba.resize((target_w, target_h), Image.LANCZOS)
    x = (hi - target_w) // 2
    y = (hi - target_h) // 2
    canvas.alpha_composite(resized, (x, y))

    final = canvas.resize((size, size), Image.LANCZOS)
    buf = io.BytesIO()
    final.save(buf, format="PNG", optimize=True, compress_level=9)
    return buf.getvalue()


def render_tv_banner(logo_rgba: Image.Image, w: int, h: int) -> bytes:
    """Render 16:9 Android TV banner with Melalitube logo, scattered 'Adhi' watermark & title."""
    hi_w, hi_h = 1280, 720
    canvas = make_gradient_bg(hi_w, hi_h, (8, 9, 16), (32, 8, 16))

    # Scattered subtle 'Adhi' watermark layer
    wm = Image.new("RGBA", (hi_w, hi_h), (0, 0, 0, 0))
    wm_font_sm = find_font(44, bold=True)
    wm_font_lg = find_font(74, bold=True)
    positions = [
        (70, 50, -16, wm_font_sm, (255, 255, 255, 18)),
        (360, 35, 12, wm_font_lg, (255, 45, 70, 22)),
        (760, 45, -12, wm_font_sm, (255, 255, 255, 20)),
        (1080, 60, 15, wm_font_lg, (255, 255, 255, 16)),
        (110, 560, 14, wm_font_lg, (255, 45, 70, 20)),
        (520, 595, -14, wm_font_sm, (255, 255, 255, 18)),
        (920, 575, 10, wm_font_lg, (255, 255, 255, 16)),
        (1120, 330, -18, wm_font_sm, (255, 45, 70, 20)),
    ]
    for px, py, angle, fnt, col in positions:
        txt_img = Image.new("RGBA", (320, 120), (0, 0, 0, 0))
        td = ImageDraw.Draw(txt_img)
        td.text((20, 15), "Adhi", font=fnt, fill=col)
        rot = txt_img.rotate(angle, resample=Image.BICUBIC, expand=True)
        wm.alpha_composite(rot, (px, py))
    canvas = Image.alpha_composite(canvas, wm)

    # Logo on the left side
    logo_h = 270
    logo_w = int(logo_rgba.width * (logo_h / logo_rgba.height))
    logo_resized = logo_rgba.resize((logo_w, logo_h), Image.LANCZOS)
    logo_x = 120
    logo_y = (hi_h - logo_h) // 2
    canvas.alpha_composite(logo_resized, (logo_x, logo_y))

    # Crisp bold typography: "Melalitube" + centered "by Adhi" pill
    draw = ImageDraw.Draw(canvas)
    title_font = find_font(124, bold=True)
    sub_font = find_font(42, bold=True)
    text_x = logo_x + logo_w + 56
    title_y = hi_h // 2 - 102

    # Soft shadow + bold crisp white title
    draw.text((text_x + 4, title_y + 6), "Melalitube", font=title_font, fill=(0, 0, 0, 155), stroke_width=2, stroke_fill=(0, 0, 0, 155))
    draw.text((text_x, title_y), "Melalitube", font=title_font, fill=(255, 255, 255, 255), stroke_width=2, stroke_fill=(255, 255, 255, 255))

    # Pill badge "by Adhi" with exact text centering
    pill_x, pill_y = text_x + 2, title_y + 150
    pill_w, pill_h = 248, 64
    draw.rounded_rectangle(
        (pill_x, pill_y, pill_x + pill_w, pill_y + pill_h),
        radius=32,
        fill=(255, 20, 48, 235),
    )
    bbox = draw.textbbox((0, 0), "by Adhi", font=sub_font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = pill_x + (pill_w - tw) // 2 - bbox[0]
    ty = pill_y + (pill_h - th) // 2 - bbox[1]
    draw.text((tx, ty), "by Adhi", font=sub_font, fill=(255, 255, 255, 255))

    final = canvas.resize((w, h), Image.LANCZOS)
    buf = io.BytesIO()
    final.save(buf, format="PNG", optimize=True, compress_level=9)
    return buf.getvalue()


def render_splash_logo(logo_rgba: Image.Image, w: int = 884, h: int = 1024) -> bytes:
    """Render transparent 884x1024 Cobalt splash logo."""
    canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    target_w = int(w * 0.88)
    scale = target_w / logo_rgba.width
    target_h = int(logo_rgba.height * scale)
    resized = logo_rgba.resize((target_w, target_h), Image.LANCZOS)
    canvas.alpha_composite(resized, ((w - target_w) // 2, (h - target_h) // 2))
    buf = io.BytesIO()
    canvas.save(buf, format="PNG", optimize=True, compress_level=9)
    return buf.getvalue()


def generate_branding_assets(logo_source: str, preview_dir: str = None) -> dict:
    logo_rgba = extract_clean_logo(logo_source)

    assets = {
        "assets/cobalt_logo_1024.png": render_splash_logo(logo_rgba, 884, 1024),
        "res/mipmap-mdpi-v4/ic_app": render_app_icon(logo_rgba, 80),
        "res/mipmap-hdpi-v4/ic_app": render_app_icon(logo_rgba, 120),
        "res/mipmap-xhdpi-v4/ic_app": render_app_icon(logo_rgba, 160),
        "res/mipmap-xxhdpi-v4/ic_app": render_app_icon(logo_rgba, 240),
        "res/mipmap-xxxhdpi-v4/ic_app": render_app_icon(logo_rgba, 320),
        "res/drawable/app_banner": render_tv_banner(logo_rgba, 160, 90),
        "res/drawable-hdpi-v4/app_banner": render_tv_banner(logo_rgba, 240, 135),
        "res/drawable-xhdpi-v4/app_banner": render_tv_banner(logo_rgba, 320, 180),
        "res/drawable-xxhdpi-v4/app_banner": render_tv_banner(logo_rgba, 480, 270),
        "res/drawable-xxxhdpi-v4/app_banner": render_tv_banner(logo_rgba, 640, 360),
    }

    if preview_dir:
        os.makedirs(preview_dir, exist_ok=True)
        open(os.path.join(preview_dir, "preview_icon.png"), "wb").write(assets["res/mipmap-xxxhdpi-v4/ic_app"])
        open(os.path.join(preview_dir, "preview_banner.png"), "wb").write(assets["res/drawable-xxxhdpi-v4/app_banner"])
        open(os.path.join(preview_dir, "preview_splash.png"), "wb").write(assets["assets/cobalt_logo_1024.png"])

    return assets


# =============================================================================
# 2. Spec-Compliant Android Binary XML (AXML) Patcher
# =============================================================================

def _decode_len8(buf: bytes, pos: int):
    v = buf[pos]
    if v & 0x80:
        return ((v & 0x7F) << 8) | buf[pos + 1], pos + 2
    return v, pos + 1


def _encode_len8(n: int) -> bytes:
    if n >= 0x80:
        return bytes([0x80 | ((n >> 8) & 0x7F), n & 0xFF])
    return bytes([n])


def _decode_len16(buf: bytes, pos: int):
    v = struct.unpack_from("<H", buf, pos)[0]
    if v & 0x8000:
        lo = struct.unpack_from("<H", buf, pos + 2)[0]
        return ((v & 0x7FFF) << 16) | lo, pos + 4
    return v, pos + 2


def _encode_len16(n: int) -> bytes:
    if n >= 0x8000:
        return struct.pack("<HH", 0x8000 | ((n >> 16) & 0x7FFF), n & 0xFFFF)
    return struct.pack("<H", n)


def parse_string_pool(chunk: bytes):
    ctype, hlen, clen = struct.unpack_from("<HHI", chunk, 0)
    assert ctype == RES_STRING_POOL_TYPE
    str_count, style_count, flags, strings_start, styles_start = struct.unpack_from("<IIIII", chunk, 8)
    is_utf8 = bool(flags & UTF8_FLAG)
    offsets = struct.unpack_from(f"<{str_count}I", chunk, hlen)

    strings = []
    for off in offsets:
        pos = strings_start + off
        if is_utf8:
            _char_len, pos = _decode_len8(chunk, pos)
            byte_len, pos = _decode_len8(chunk, pos)
            s = chunk[pos : pos + byte_len].decode("utf-8")
        else:
            char_len, pos = _decode_len16(chunk, pos)
            s = chunk[pos : pos + char_len * 2].decode("utf-16-le")
        strings.append(s)

    styles_tail = chunk[styles_start:] if style_count > 0 and styles_start > 0 else b""
    return {
        "flags": flags,
        "is_utf8": is_utf8,
        "style_count": style_count,
        "strings": strings,
        "styles_tail": styles_tail,
    }


def build_string_pool(sp: dict) -> bytes:
    strings = sp["strings"]
    is_utf8 = sp["is_utf8"]
    flags = sp["flags"]
    style_count = sp["style_count"]
    styles_tail = sp["styles_tail"]

    str_blob = bytearray()
    offsets = []
    for s in strings:
        offsets.append(len(str_blob))
        if is_utf8:
            b = s.encode("utf-8")
            str_blob.extend(_encode_len8(len(s)))
            str_blob.extend(_encode_len8(len(b)))
            str_blob.extend(b)
            str_blob.append(0)
        else:
            b = s.encode("utf-16-le")
            str_blob.extend(_encode_len16(len(s)))
            str_blob.extend(b)
            str_blob.extend(b"\x00\x00")

    while len(str_blob) % 4 != 0:
        str_blob.append(0)

    hlen = 28
    offsets_bytes = struct.pack(f"<{len(offsets)}I", *offsets)
    strings_start = hlen + len(offsets_bytes) + style_count * 4
    styles_start = (strings_start + len(str_blob)) if style_count > 0 else 0
    total_size = strings_start + len(str_blob) + len(styles_tail)

    header = struct.pack(
        "<HHIIIIII",
        RES_STRING_POOL_TYPE,
        hlen,
        total_size,
        len(strings),
        style_count,
        flags,
        strings_start,
        styles_start,
    )
    return header + offsets_bytes + bytes(str_blob) + styles_tail


def patch_android_manifest(axml: bytes) -> bytes:
    """
    Patch binary AndroidManifest.xml:
      - label "TizenTube" -> "Melalitube"
      - package "io.gh.reisxd.tizentube.cobalt" -> "com.adhi.melalitube"
      - fileprovider authority -> "com.adhi.melalitube.fileprovider"
      - android:debuggable -> false
      - android:extractNativeLibs -> true (inserted into ResMap + <application>)
    """
    ftype, fhdr, fsize = struct.unpack_from("<HHI", axml, 0)
    assert ftype == RES_XML_TYPE and fhdr == 8

    # Split into top-level chunks
    chunks = []
    pos = fhdr
    while pos < len(axml):
        ctype, chdr, csize = struct.unpack_from("<HHI", axml, pos)
        chunks.append((ctype, chdr, bytearray(axml[pos : pos + csize])))
        pos += csize

    # Parse StringPool and ResourceMap
    sp_idx = next(i for i, c in enumerate(chunks) if c[0] == RES_STRING_POOL_TYPE)
    rm_idx = next(i for i, c in enumerate(chunks) if c[0] == RES_XML_RESOURCE_MAP_TYPE)

    sp = parse_string_pool(bytes(chunks[sp_idx][2]))
    rm_chunk = chunks[rm_idx][2]
    rm_count = (len(rm_chunk) - 8) // 4
    res_ids = list(struct.unpack_from(f"<{rm_count}I", rm_chunk, 8))

    # 1. Replace text strings in-place (preserves indices!)
    replacements = {
        "TizenTube": "Melalitube",
        "io.gh.reisxd.tizentube.cobalt": "com.adhi.melalitube",
        "io.gh.reisxd.tizentube.cobalt.fileprovider": "com.adhi.melalitube.fileprovider",
    }
    replaced = set()
    for i, s in enumerate(sp["strings"]):
        if s in replacements:
            sp["strings"][i] = replacements[s]
            replaced.add(s)

    for k in replacements:
        if k not in replaced:
            raise RuntimeError(f"Expected string {k!r} not found in AndroidManifest.xml")

    # 2. Ensure extractNativeLibs exists in ResourceMap + StringPool
    insert_at = None
    if ATTR_EXTRACT_NATIVE_LIBS_ID in res_ids:
        extract_attr_str_idx = res_ids.index(ATTR_EXTRACT_NATIVE_LIBS_ID)
    else:
        insert_at = len(res_ids)
        res_ids.append(ATTR_EXTRACT_NATIVE_LIBS_ID)
        sp["strings"].insert(insert_at, "extractNativeLibs")
        extract_attr_str_idx = insert_at

    def shift_idx(idx: int) -> int:
        if insert_at is None or idx == 0xFFFFFFFF:
            return idx
        return idx + 1 if idx >= insert_at else idx

    android_ns_idx = sp["strings"].index(ANDROID_NS_URI)
    application_str_idx = sp["strings"].index("application")
    debuggable_str_idx = res_ids.index(ATTR_DEBUGGABLE_ID) if ATTR_DEBUGGABLE_ID in res_ids else -1

    # Rebuild ResourceMap chunk
    new_rm = struct.pack("<HHI", RES_XML_RESOURCE_MAP_TYPE, 8, 8 + len(res_ids) * 4) + struct.pack(
        f"<{len(res_ids)}I", *res_ids
    )
    chunks[rm_idx] = (RES_XML_RESOURCE_MAP_TYPE, 8, bytearray(new_rm))

    # 3. Shift string references across all XML chunks & patch <application>
    app_patched = False
    for ci, (ctype, chdr, buf) in enumerate(chunks):
        if ctype in (RES_XML_START_NAMESPACE_TYPE, RES_XML_END_NAMESPACE_TYPE):
            comment, prefix, uri = struct.unpack_from("<III", buf, 12)
            struct.pack_into("<III", buf, 12, shift_idx(comment), shift_idx(prefix), shift_idx(uri))

        elif ctype == RES_XML_END_ELEMENT_TYPE:
            comment, ns, name = struct.unpack_from("<III", buf, 12)
            struct.pack_into("<III", buf, 12, shift_idx(comment), shift_idx(ns), shift_idx(name))

        elif ctype == RES_XML_CDATA_TYPE:
            comment, data_idx = struct.unpack_from("<II", buf, 12)
            struct.pack_into("<II", buf, 12, shift_idx(comment), shift_idx(data_idx))
            val_type = buf[23]
            if val_type == TYPE_STRING:
                vdata = struct.unpack_from("<I", buf, 24)[0]
                struct.pack_into("<I", buf, 24, shift_idx(vdata))

        elif ctype == RES_XML_START_ELEMENT_TYPE:
            comment = shift_idx(struct.unpack_from("<I", buf, 12)[0])
            ns = shift_idx(struct.unpack_from("<I", buf, 16)[0])
            name = shift_idx(struct.unpack_from("<I", buf, 20)[0])
            struct.pack_into("<III", buf, 12, comment, ns, name)

            attr_start, attr_size, attr_count, id_idx, class_idx, style_idx = struct.unpack_from("<HHHHHH", buf, 24)
            attrs_base = chdr + attr_start  # standard = 16 + 20 = 36

            parsed_attrs = []
            for ai in range(attr_count):
                off = attrs_base + ai * attr_size
                a_ns, a_name, a_raw, tv_size, tv_res0, tv_type, tv_data = struct.unpack_from("<IIIHBBI", buf, off)
                a_ns = shift_idx(a_ns)
                a_name = shift_idx(a_name)
                a_raw = shift_idx(a_raw)
                if tv_type == TYPE_STRING:
                    tv_data = shift_idx(tv_data)

                # Turn off android:debuggable on <application>
                if name == application_str_idx and a_name == debuggable_str_idx:
                    tv_type = TYPE_INT_BOOLEAN
                    tv_data = 0x00000000

                parsed_attrs.append([a_ns, a_name, a_raw, tv_size, tv_res0, tv_type, tv_data])

            if name == application_str_idx:
                app_patched = True
                # Update or insert android:extractNativeLibs="true"
                existing = [a for a in parsed_attrs if a[1] == extract_attr_str_idx]
                if existing:
                    existing[0][5] = TYPE_INT_BOOLEAN
                    existing[0][6] = 0xFFFFFFFF
                else:
                    new_attr = [android_ns_idx, extract_attr_str_idx, 0xFFFFFFFF, 8, 0, TYPE_INT_BOOLEAN, 0xFFFFFFFF]
                    # Keep resource-ID-backed attributes in ascending resId order (aapt2 convention)
                    def attr_sort_key(a):
                        idx = a[1]
                        if idx < len(res_ids):
                            return (0, res_ids[idx])
                        return (1, idx)

                    inserted = False
                    new_key = attr_sort_key(new_attr)
                    for pos_i, a in enumerate(parsed_attrs):
                        if attr_sort_key(a) > new_key:
                            parsed_attrs.insert(pos_i, new_attr)
                            inserted = True
                            break
                    if not inserted:
                        parsed_attrs.append(new_attr)

                    # Shift 1-based special attribute indices if needed (rarely set on <application>)
                    attr_count = len(parsed_attrs)

            # Re-pack START_ELEMENT chunk
            new_buf = bytearray(buf[:attrs_base])
            for a in parsed_attrs:
                new_buf.extend(struct.pack("<IIIHBBI", *a))
            struct.pack_into("<I", new_buf, 4, len(new_buf))
            struct.pack_into("<H", new_buf, 28, len(parsed_attrs))
            chunks[ci] = (ctype, chdr, new_buf)

    if not app_patched:
        raise RuntimeError("<application> element not found in AndroidManifest.xml")

    # Rebuild StringPool chunk
    new_sp = build_string_pool(sp)
    chunks[sp_idx] = (RES_STRING_POOL_TYPE, 28, bytearray(new_sp))

    body = b"".join(bytes(c[2]) for c in chunks)
    total_len = 8 + len(body)
    return struct.pack("<HHI", RES_XML_TYPE, 8, total_len) + body


# =============================================================================
# 3. Native Library (.so) Exact-Length Patcher
# =============================================================================

def patch_libchrobalt(data: bytes) -> bytes:
    buf = bytearray(data)
    for old, new in SO_PATCHES:
        assert len(old) == len(new), f"Length mismatch: {len(old)} != {len(new)}"
        count = buf.count(old)
        if count != 1:
            raise RuntimeError(f"Expected exactly 1 occurrence of {old!r}, found {count}")
        pos = buf.find(old)
        buf[pos : pos + len(new)] = new
    return bytes(buf)


# =============================================================================
# 4. Main Build Pipeline
# =============================================================================

def run_cmd(cmd, **kwargs):
    print("+", " ".join(cmd))
    subprocess.run(cmd, check=True, **kwargs)


def build_apk(
    input_apk: str,
    logo_source: str,
    output_apk: str,
    keystore: str,
    ks_pass: str,
    key_alias: str,
    preview_dir: str = None,
):
    if not os.path.exists(input_apk):
        raise FileNotFoundError(f"Input APK not found: {input_apk}")
    if not os.path.exists(logo_source):
        raise FileNotFoundError(f"Logo source not found: {logo_source}")

    orig_size = os.path.getsize(input_apk)
    print(f"[1/5] Generating Melalitube icons, banners & splash from {logo_source}...")
    brand_assets = generate_branding_assets(logo_source, preview_dir=preview_dir)

    tmpdir = tempfile.mkdtemp(prefix="melalitube_build_")
    try:
        unsigned_apk = os.path.join(tmpdir, "unsigned.apk")
        aligned_apk = os.path.join(tmpdir, "aligned.apk")

        print(f"[2/5] Patching & size-optimizing {input_apk} ({orig_size / 1024 / 1024:.2f} MB)...")
        with zipfile.ZipFile(input_apk, "r") as zin, zipfile.ZipFile(
            unsigned_apk, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9
        ) as zout:
            for item in zin.infolist():
                name = item.filename

                # Drop original signatures so apksigner can cleanly sign the new APK
                if name.startswith("META-INF/") and (
                    name.endswith(".SF")
                    or name.endswith(".RSA")
                    or name.endswith(".DSA")
                    or name.endswith(".EC")
                    or name == "META-INF/MANIFEST.MF"
                ):
                    continue

                if name in brand_assets:
                    data = brand_assets[name]
                    comp = zipfile.ZIP_STORED
                else:
                    data = zin.read(name)
                    if name == "AndroidManifest.xml":
                        data = patch_android_manifest(data)
                        comp = zipfile.ZIP_DEFLATED
                    elif name == "lib/armeabi-v7a/libchrobalt.so":
                        data = patch_libchrobalt(data)
                        comp = zipfile.ZIP_DEFLATED  # ~25 MB saved with extractNativeLibs="true"!
                    elif name.endswith(".so"):
                        comp = zipfile.ZIP_DEFLATED
                    elif name in MUST_STORE_PATHS or name.lower().endswith(ALREADY_COMPRESSED_EXTS):
                        comp = zipfile.ZIP_STORED
                    else:
                        comp = zipfile.ZIP_DEFLATED

                zi = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
                zi.compress_type = comp
                zi.external_attr = item.external_attr
                if comp == zipfile.ZIP_DEFLATED:
                    zout.writestr(zi, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
                else:
                    zout.writestr(zi, data, compress_type=zipfile.ZIP_STORED)

        print("[3/5] Running zipalign -p 4...")
        zipalign_bin = shutil.which("zipalign")
        if not zipalign_bin:
            raise RuntimeError("zipalign not found in PATH")
        run_cmd([zipalign_bin, "-p", "-f", "4", unsigned_apk, aligned_apk])

        # Ensure signing keystore exists
        if not os.path.exists(keystore):
            print(f"[4/5] Generating Melalitube release keystore at {keystore}...")
            os.makedirs(os.path.dirname(os.path.abspath(keystore)), exist_ok=True)
            keytool_bin = shutil.which("keytool")
            if not keytool_bin:
                raise RuntimeError("keytool not found in PATH")
            run_cmd([
                keytool_bin, "-genkeypair", "-v",
                "-keystore", keystore,
                "-storepass", ks_pass,
                "-keypass", ks_pass,
                "-alias", key_alias,
                "-keyalg", "RSA",
                "-keysize", "2048",
                "-validity", "10000",
                "-dname", "CN=Melalitube by Adhi, OU=Melalitube, O=Adhi, L=Bali, C=ID",
            ])

        print("[5/5] Signing APK with apksigner (v1+v2+v3)...")
        apksigner_bin = shutil.which("apksigner")
        if not apksigner_bin:
            raise RuntimeError("apksigner not found in PATH")
        os.makedirs(os.path.dirname(os.path.abspath(output_apk)), exist_ok=True)
        run_cmd([
            apksigner_bin, "sign",
            "--ks", keystore,
            "--ks-pass", f"pass:{ks_pass}",
            "--key-pass", f"pass:{ks_pass}",
            "--ks-key-alias", key_alias,
            "--v1-signing-enabled", "true",
            "--v2-signing-enabled", "true",
            "--v3-signing-enabled", "true",
            "--out", output_apk,
            aligned_apk,
        ])

        run_cmd([apksigner_bin, "verify", "--verbose", output_apk])

        final_size = os.path.getsize(output_apk)
        saved_mb = (orig_size - final_size) / 1024 / 1024
        pct = (1 - final_size / orig_size) * 100
        print("\n=== BUILD SUCCESS ===")
        print(f"Original APK : {orig_size / 1024 / 1024:.2f} MB")
        print(f"Melalitube   : {final_size / 1024 / 1024:.2f} MB")
        print(f"Size Saved   : {saved_mb:.2f} MB ({pct:.1f}% smaller!)")
        print(f"Output Path  : {output_apk}")
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


def main():
    p = argparse.ArgumentParser(description="Build optimized & rebranded Melalitube APK (by Adhi)")
    p.add_argument("--input", required=True, help="Path to original cobalt-arm.apk")
    p.add_argument("--logo", required=True, help="Path to Melalitube logo image")
    p.add_argument("--output", required=True, help="Path to output Melalitube APK")
    p.add_argument("--keystore", default="melalitube-release.jks", help="Path to signing keystore")
    p.add_argument("--ks-pass", default="melalitube-adhi", help="Keystore password")
    p.add_argument("--key-alias", default="melalitube", help="Key alias")
    p.add_argument("--preview-dir", default=None, help="Optional dir to save preview icon/banner PNGs")
    args = p.parse_args()
    build_apk(
        input_apk=args.input,
        logo_source=args.logo,
        output_apk=args.output,
        keystore=args.keystore,
        ks_pass=args.ks_pass,
        key_alias=args.key_alias,
        preview_dir=args.preview_dir,
    )


if __name__ == "__main__":
    main()
