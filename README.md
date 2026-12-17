# Melalitube — by Adhi

**Melalitube** adalah modifikasi, rebrand, dan optimasi ukuran dari YouTube TV Cobalt runtime & userscript, dibuat dan dikustomisasi oleh **Adhi**.

## Fitur Utama
- **Ukuran APK Lebih Kecil (~37% lebih hemat)**: Mengaktifkan `android:extractNativeLibs="true"`, mengompresi native library (`libchrobalt.so` & `libchrome_crashpad_handler.so`) dan `.dex` dengan deflate level 9, serta mengoptimalkan aset gambar tanpa mengurangi fitur atau stabilitas.
- **Rebrand Penuh ke Melalitube**:
  - Nama Aplikasi: **Melalitube**
  - Package ID: `com.adhi.melalitube` (bisa di-install berdampingan dengan aplikasi lain)
  - Logo launcher, banner Android TV, & splash screen kustom Melalitube
- **UI Layar Login Awal Modern**:
  - Background gelap modern bergradasi dengan banyak teks **"Adhi"** tersebar di seluruh layar
  - Teks layar awal / login diubah menjadi **"nyen kel melali jani?"**
- **Fitur Melalitube yang Jelas & Lengkap**:
  - **Melalitube AdBlocker** (Blokir Semua Iklan)
  - **Melalitube SponsorSkip** (Lewati Segmen Sponsor, Intro, Outro, Promosi Diri, dll.)
  - **Melalitube Judul & Thumbnail Bersih (DeArrow)**
  - **Melalitube Pemutar Video** (Resolusi Default, Kecepatan Putar, Pilihan Codec AV1/VP9/H.264, Auto Frame Rate, PiP / Mini Player)
  - **Melalitube Subtitle & Gaya Teks**
  - **Melalitube Tampilan & Navigasi UI** (Jam Digital, Sidebar Kustom, Peredupan Layar, Sembunyikan Video Ditonton)
  - **Pembaruan Melalitube** langsung dari GitHub Releases repositori ini

## Kredit
- **Modifikasi, Rebrand & Desain UI**: **Adhi** (`asepatauadhi`)
- **Engine**: Berbasis proyek open-source Cobalt & TizenTube (GPL-3.0)

## Build Otomatis via GitHub Actions
Setiap push ke branch `main` (atau manual lewat **Actions → Build Melalitube APK → Run workflow**) akan otomatis:
1. Mem-build userscript `dist/melali.js` (disajikan via jsDelivr).
2. Mengunduh base APK Cobalt ARM, menerapkan rebrand + patch + optimasi ukuran, melakukan `zipalign` & `apksigner`.
3. Mengunggah `Melalitube-arm.apk` ke **Actions Artifacts** dan **GitHub Releases**.
