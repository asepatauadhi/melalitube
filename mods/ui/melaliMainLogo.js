// Melalitube Main Menu Logo Replacer — by Adhi
// Replaces the YouTube TV main header / sidebar logo with the native-style Melalitube wordmark.
// 100% Pure DOM (TrustedTypes-safe, zero innerHTML), lightweight throttled observer.

function createSvg(tag, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  if (attrs) {
    Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
  }
  return el;
}

function createMelaliWordmark() {
  const wrap = document.createElement('span');
  wrap.className = 'melali-main-wordmark';
  wrap.setAttribute('aria-label', 'Melalitube');

  const svg = createSvg('svg', {
    viewBox: '0 0 120 84',
    class: 'melali-wordmark-icon',
    'aria-hidden': 'true'
  });
  svg.appendChild(createSvg('rect', { x: 2, y: 2, width: 116, height: 80, rx: 22, fill: '#FF0018' }));
  svg.appendChild(createSvg('path', { d: 'M26 64V20h15l19 20 19-20h15v44H79V41L60 61 41 41v23H26z', fill: '#FFFFFF' }));
  svg.appendChild(createSvg('path', { d: 'M51 34l18 11-18 11V34z', fill: '#FF0018' }));

  const text = document.createElement('span');
  text.className = 'melali-wordmark-text';
  text.textContent = 'Melalitube';

  wrap.appendChild(svg);
  wrap.appendChild(text);
  return wrap;
}

function replaceWithMelaliLogo(el) {
  if (!el || el.dataset.melaliLogoDone === '1') return;
  if (el.closest && el.closest('#melali-login-bg, .melali-main-wordmark, ytlr-watch-default, ytlr-player')) return;

  el.dataset.melaliLogoDone = '1';

  // If element is an <img>, swap it in parent with our crisp SVG wordmark
  if (el.tagName === 'IMG') {
    const parent = el.parentNode;
    if (parent && !parent.querySelector('.melali-main-wordmark')) {
      const wm = createMelaliWordmark();
      el.style.display = 'none';
      parent.insertBefore(wm, el);
    }
    return;
  }

  // Hide existing children cleanly (preserves YT's internal references without crashing Polymer/Zylon)
  for (let i = 0; i < el.children.length; i++) {
    const ch = el.children[i];
    if (!ch.classList.contains('melali-main-wordmark')) {
      ch.style.display = 'none';
    }
  }
  if (!el.querySelector('.melali-main-wordmark')) {
    el.appendChild(createMelaliWordmark());
  }
}

const LOGO_SELECTORS = [
  'ytlr-logo-entity',
  'ytlr-logo-renderer',
  '.ytLrLogoEntityHost',
  '.ytLrLogoEntity',
  '.ytLrLogoRendererHost',
  '.ytLrTopbarLogoRenderer',
  'ytlr-tv-browse-header-renderer [class*="Logo"]',
  'ytlr-tv-browse-header-renderer [class*="logo"]',
  'ytlr-browse-header-renderer [class*="Logo"]',
  'ytlr-browse-header-renderer [class*="logo"]',
  'ytlr-guide-response [class*="Logo"]',
  'ytlr-guide-response [class*="logo"]',
  '[idomkey*="logo" i]',
  'img[src*="yt_logo"]',
  'img[src*="youtube_logo"]',
  'img[src*="yt_tv_logo"]',
  'img[src*="tv_logo"]'
];

function scanAndReplaceMainLogos() {
  try {
    // 1. Direct selector match for YouTube TV logo hosts
    for (let i = 0; i < LOGO_SELECTORS.length; i++) {
      const nodes = document.querySelectorAll(LOGO_SELECTORS[i]);
      for (let j = 0; j < nodes.length; j++) {
        const node = nodes[j];
        if (node.dataset.melaliLogoDone === '1') continue;
        // Skip channel avatar / thumbnail images
        if (node.closest && node.closest('ytlr-tile-renderer, ytlr-channel-tile-renderer, ytlr-compact-video-renderer')) continue;
        replaceWithMelaliLogo(node);
      }
    }

    // 2. Fallback: Detect YouTube SVG wordmarks in top header zone (top 140px of viewport)
    const svgs = document.querySelectorAll('ytlr-app svg, #container svg');
    for (let i = 0; i < svgs.length; i++) {
      const svg = svgs[i];
      if (svg.dataset.melaliLogoDone === '1') continue;
      if (svg.closest && svg.closest('#melali-login-bg, .melali-main-wordmark, ytlr-tile-renderer, ytlr-watch-default, ytlr-overlay-panel-renderer')) continue;
      const rect = svg.getBoundingClientRect();
      if (rect.width >= 75 && rect.width <= 260 && rect.height >= 16 && rect.height <= 64 && rect.top >= 0 && rect.top <= 140) {
        const ratio = rect.width / Math.max(rect.height, 1);
        const aria = ((svg.getAttribute('aria-label') || '') + ' ' + (svg.parentElement?.getAttribute('aria-label') || '')).toLowerCase();
        const isYtWordmark = aria.includes('youtube') || (ratio >= 2.3 && ratio <= 5.5 && rect.right > window.innerWidth * 0.55);
        if (isYtWordmark) {
          svg.dataset.melaliLogoDone = '1';
          const host = svg.parentElement;
          if (host && host.dataset.melaliLogoDone !== '1') {
            replaceWithMelaliLogo(host);
          }
        }
      }
    }
  } catch (e) {}
}

let logoTimer = null;
function scheduleLogoScan() {
  if (logoTimer) return;
  logoTimer = setTimeout(() => {
    logoTimer = null;
    scanAndReplaceMainLogos();
  }, 220);
}

function initMainLogoReplacer() {
  if (!document.body) return setTimeout(initMainLogoReplacer, 150);
  scanAndReplaceMainLogos();
  const obs = new MutationObserver(scheduleLogoScan);
  obs.observe(document.body, { childList: true, subtree: true });
  setInterval(scanAndReplaceMainLogos, 2000);
}

setTimeout(initMainLogoReplacer, 100);
