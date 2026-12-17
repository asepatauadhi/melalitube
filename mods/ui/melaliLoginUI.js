// Melalitube Modern Login & Startup UI — Crafted by Adhi
// Replaces initial login / "Who's watching?" heading with "nyen kel melali jani?"
// and applies a modern dark atmospheric backdrop with scattered "Adhi" typography.

const LOGIN_TEXT_TARGET = 'nyen kel melali jani?';

const LOGIN_HEADING_PATTERNS = [
  /^who'?s\s+watching\??$/i,
  /^siapa\s+yang\s+menonton\??$/i,
  /^sign\s*in(\s+to\s+youtube)?\??$/i,
  /^masuk(\s+ke\s+youtube)?\??$/i,
  /^log\s*in(\s+to\s+youtube)?\??$/i,
  /^choose\s+an\s+account$/i,
  /^pilih\s+akun$/i,
  /^welcome\s+back!?$/i,
  /^selamat\s+datang\s+kembali!?$/i,
  /^add\s+account$/i
];

const LOGIN_CONTAINER_SELECTORS = [
  'ytlr-who-is-watching-renderer',
  'ytlr-account-selector',
  'ytlr-account-selector-renderer',
  'ytlr-sign-in-page-renderer',
  'ytlr-sign-in-renderer',
  'ytlr-sign-in-welcome-page-renderer',
  'ytlr-account-linking-page-renderer',
  'ytlr-tv-sign-in-renderer',
  'ytlr-profile-selector-renderer',
  'ytlr-startup-screen-renderer',
  '.ytLrWhoIsWatchingRendererHost',
  '.ytLrAccountSelectorHost',
  '.ytLrSignInPageRendererHost',
  '[idomkey*="who_is_watching"]',
  '[idomkey*="whos_watching"]',
  '[idomkey*="account_selector"]',
  '[idomkey*="sign_in"]',
  '[idomkey*="signin"]'
];

// Deterministic scattered "Adhi" layout across a 6x6 jittered grid (36 nodes)
// Balanced coverage with varied sizes, angles, weights, and visual treatments.
const ADHI_SCATTER_NODES = [
  { x: 4,  y: 6,  size: 2.8, rot: -18, style: 'outline', weight: 800, op: 0.14, delay: 0.0 },
  { x: 19, y: 11, size: 1.5, rot: 14,  style: 'solid',   weight: 600, op: 0.10, delay: 1.2 },
  { x: 36, y: 5,  size: 3.4, rot: -8,  style: 'crimson', weight: 900, op: 0.15, delay: 2.4 },
  { x: 54, y: 9,  size: 1.8, rot: 22,  style: 'solid',   weight: 700, op: 0.09, delay: 0.7 },
  { x: 71, y: 6,  size: 3.1, rot: -15, style: 'outline', weight: 800, op: 0.15, delay: 3.1 },
  { x: 88, y: 12, size: 2.1, rot: 11,  style: 'crimson', weight: 700, op: 0.14, delay: 1.8 },

  { x: 9,  y: 24, size: 1.6, rot: 19,  style: 'crimson', weight: 700, op: 0.13, delay: 2.1 },
  { x: 25, y: 27, size: 3.8, rot: -22, style: 'outline', weight: 900, op: 0.12, delay: 0.5 },
  { x: 44, y: 22, size: 1.4, rot: 9,   style: 'solid',   weight: 500, op: 0.08, delay: 3.6 },
  { x: 62, y: 26, size: 2.6, rot: -12, style: 'solid',   weight: 800, op: 0.10, delay: 1.4 },
  { x: 79, y: 21, size: 1.9, rot: 24,  style: 'outline', weight: 700, op: 0.13, delay: 2.9 },
  { x: 92, y: 29, size: 3.2, rot: -16, style: 'solid',   weight: 900, op: 0.09, delay: 0.3 },

  { x: 3,  y: 43, size: 3.6, rot: -11, style: 'solid',   weight: 900, op: 0.09, delay: 1.7 },
  { x: 18, y: 46, size: 1.7, rot: 16,  style: 'outline', weight: 600, op: 0.14, delay: 2.8 },
  { x: 33, y: 41, size: 2.3, rot: -25, style: 'crimson', weight: 800, op: 0.12, delay: 0.9 },
  { x: 51, y: 45, size: 4.1, rot: 7,   style: 'outline', weight: 900, op: 0.10, delay: 3.4 },
  { x: 69, y: 40, size: 1.5, rot: -19, style: 'solid',   weight: 600, op: 0.09, delay: 1.1 },
  { x: 85, y: 47, size: 2.9, rot: 13,  style: 'crimson', weight: 800, op: 0.15, delay: 2.3 },

  { x: 8,  y: 61, size: 2.2, rot: 21,  style: 'outline', weight: 700, op: 0.15, delay: 3.0 },
  { x: 24, y: 64, size: 1.5, rot: -14, style: 'solid',   weight: 600, op: 0.09, delay: 0.6 },
  { x: 40, y: 59, size: 3.3, rot: 12,  style: 'solid',   weight: 800, op: 0.08, delay: 2.0 },
  { x: 58, y: 63, size: 1.9, rot: -23, style: 'crimson', weight: 700, op: 0.14, delay: 1.5 },
  { x: 75, y: 58, size: 3.7, rot: 8,   style: 'outline', weight: 900, op: 0.12, delay: 3.8 },
  { x: 91, y: 65, size: 1.6, rot: -17, style: 'solid',   weight: 600, op: 0.10, delay: 0.4 },

  { x: 5,  y: 79, size: 3.0, rot: -20, style: 'crimson', weight: 800, op: 0.15, delay: 1.9 },
  { x: 21, y: 76, size: 2.5, rot: 15,  style: 'outline', weight: 800, op: 0.13, delay: 3.2 },
  { x: 38, y: 81, size: 1.4, rot: -9,  style: 'solid',   weight: 500, op: 0.09, delay: 0.8 },
  { x: 55, y: 77, size: 3.5, rot: 18,  style: 'crimson', weight: 900, op: 0.13, delay: 2.6 },
  { x: 72, y: 82, size: 2.0, rot: -13, style: 'solid',   weight: 700, op: 0.10, delay: 1.0 },
  { x: 87, y: 78, size: 3.1, rot: 20,  style: 'outline', weight: 800, op: 0.14, delay: 3.5 },

  { x: 11, y: 92, size: 1.7, rot: 10,  style: 'solid',   weight: 600, op: 0.11, delay: 2.2 },
  { x: 29, y: 90, size: 2.9, rot: -16, style: 'solid',   weight: 800, op: 0.09, delay: 0.2 },
  { x: 47, y: 93, size: 2.1, rot: 14,  style: 'outline', weight: 700, op: 0.14, delay: 1.6 },
  { x: 64, y: 91, size: 1.5, rot: -21, style: 'crimson', weight: 700, op: 0.14, delay: 2.7 },
  { x: 80, y: 93, size: 2.7, rot: 9,   style: 'solid',   weight: 800, op: 0.09, delay: 0.5 },
  { x: 94, y: 89, size: 1.8, rot: -12, style: 'outline', weight: 700, op: 0.13, delay: 3.3 }
];

function createMelaliSvgLogo() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 120 84');
  svg.setAttribute('width', '28');
  svg.setAttribute('height', '20');
  svg.setAttribute('aria-hidden', 'true');

  const rect = document.createElementNS(ns, 'rect');
  rect.setAttribute('x', '2');
  rect.setAttribute('y', '2');
  rect.setAttribute('width', '116');
  rect.setAttribute('height', '80');
  rect.setAttribute('rx', '22');
  rect.setAttribute('fill', '#FF0000');
  svg.appendChild(rect);

  const mPath = document.createElementNS(ns, 'path');
  mPath.setAttribute('d', 'M26 64V20h15l19 20 19-20h15v44H79V41L60 61 41 41v23H26z');
  mPath.setAttribute('fill', '#FFFFFF');
  svg.appendChild(mPath);

  const playPath = document.createElementNS(ns, 'path');
  playPath.setAttribute('d', 'M51 34l18 11-18 11V34z');
  playPath.setAttribute('fill', '#FF0000');
  svg.appendChild(playPath);

  return svg;
}

let bgElement = null;
let isLoginActive = false;

function buildBackdropElement() {
  if (bgElement && document.body && document.body.contains(bgElement)) {
    return bgElement;
  }

  const root = document.createElement('div');
  root.id = 'melali-login-bg';
  root.setAttribute('aria-hidden', 'true');

  const orbLayer = document.createElement('div');
  orbLayer.className = 'melali-bg-orbs';
  ['melali-orb melali-orb-1', 'melali-orb melali-orb-2', 'melali-orb melali-orb-3', 'melali-bg-grid'].forEach((cls) => {
    const d = document.createElement('div');
    d.className = cls;
    orbLayer.appendChild(d);
  });
  root.appendChild(orbLayer);

  const scatterLayer = document.createElement('div');
  scatterLayer.className = 'melali-adhi-scatter';

  for (let i = 0; i < ADHI_SCATTER_NODES.length; i++) {
    const n = ADHI_SCATTER_NODES[i];
    const span = document.createElement('span');
    span.className = `melali-adhi-word melali-adhi-${n.style}`;
    span.textContent = 'Adhi';
    span.style.left = `${n.x}%`;
    span.style.top = `${n.y}%`;
    span.style.fontSize = `${n.size}rem`;
    span.style.fontWeight = String(n.weight);
    span.style.opacity = String(n.op);
    span.style.setProperty('--melali-rot', `${n.rot}deg`);
    span.style.animationDelay = `${n.delay}s`;
    scatterLayer.appendChild(span);
  }
  root.appendChild(scatterLayer);

  const topBadge = document.createElement('div');
  topBadge.className = 'melali-brand-pill';
  topBadge.appendChild(createMelaliSvgLogo());
  const brandName = document.createElement('span');
  brandName.className = 'melali-brand-name';
  brandName.textContent = 'Melalitube';
  topBadge.appendChild(brandName);
  root.appendChild(topBadge);

  const creditBadge = document.createElement('div');
  creditBadge.className = 'melali-credit-pill';
  const dot = document.createElement('span');
  dot.className = 'melali-credit-dot';
  const creditText = document.createElement('span');
  creditText.textContent = 'Crafted by ';
  const strong = document.createElement('strong');
  strong.textContent = 'Adhi';
  creditText.appendChild(strong);
  creditBadge.appendChild(dot);
  creditBadge.appendChild(creditText);
  root.appendChild(creditBadge);

  bgElement = root;
  return root;
}

function isElementVisible(el) {
  if (!el || !el.getBoundingClientRect) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 100 && rect.height > 100;
}

function isVideoActivelyPlaying() {
  const video = document.querySelector('video');
  if (!video) return false;
  const rect = video.getBoundingClientRect();
  return !video.paused && video.currentTime > 0 && rect.width > 300 && rect.height > 200;
}

function isLoginHeadingText(text) {
  if (!text) return false;
  const clean = text.trim();
  if (!clean || clean.length > 60) return false;
  return LOGIN_HEADING_PATTERNS.some((re) => re.test(clean));
}

function findActiveLoginContainers() {
  const found = [];
  for (let i = 0; i < LOGIN_CONTAINER_SELECTORS.length; i++) {
    const matches = document.querySelectorAll(LOGIN_CONTAINER_SELECTORS[i]);
    for (let j = 0; j < matches.length; j++) {
      if (isElementVisible(matches[j])) {
        found.push(matches[j]);
      }
    }
  }
  return found;
}

function rewriteLoginHeadings(scopeRoot) {
  if (!scopeRoot) return false;
  let matchedAny = false;

  const candidates = scopeRoot.querySelectorAll(
    'h1, h2, h3, yt-formatted-string, [class*="title"], [class*="Title"], [class*="header"], [class*="Header"], [class*="heading"], [class*="Heading"], [idomkey*="title"], [idomkey*="header"]'
  );

  for (let i = 0; i < candidates.length; i++) {
    const el = candidates[i];
    if (el.closest && el.closest('#melali-login-bg')) continue;
    if (el.children.length > 2) continue;

    const txt = (el.textContent || '').trim();
    if (!txt) continue;

    if (txt.toLowerCase() === LOGIN_TEXT_TARGET) {
      el.classList.add('melali-login-heading');
      matchedAny = true;
      continue;
    }

    if (isLoginHeadingText(txt)) {
      // Avoid replacing small sidebar/button labels like "Sign in" inside normal guide nav
      if (el.closest && el.closest('ytlr-guide-response, ytlr-guide-entry-renderer, ytlr-pivot-bar-renderer')) {
        continue;
      }
      el.textContent = LOGIN_TEXT_TARGET;
      el.classList.add('melali-login-heading');
      matchedAny = true;
    }
  }

  return matchedAny;
}

function detectLoginScreen() {
  if (isVideoActivelyPlaying()) return { active: false, containers: [] };

  const containers = findActiveLoginContainers();
  if (containers.length > 0) {
    return { active: true, containers };
  }

  const hash = (window.location.hash || '').toLowerCase();
  if (
    hash.includes('who_is_watching') ||
    hash.includes('whos_watching') ||
    hash.includes('account_selector') ||
    hash.includes('sign_in') ||
    hash.includes('signin')
  ) {
    return { active: true, containers: [] };
  }

  // Fallback: detect full-screen heading text when YouTube TV uses generic wrapper tags
  const headings = document.querySelectorAll('h1, h2, yt-formatted-string, [class*="Title"], [class*="Header"]');
  for (let i = 0; i < headings.length; i++) {
    const h = headings[i];
    if (h.closest && h.closest('#melali-login-bg, ytlr-guide-response, ytlr-guide-entry-renderer, ytlr-watch-next-results')) {
      continue;
    }
    const txt = (h.textContent || '').trim();
    if (
      txt.toLowerCase() === LOGIN_TEXT_TARGET ||
      /^who'?s\s+watching\??$/i.test(txt) ||
      /^siapa\s+yang\s+menonton\??$/i.test(txt) ||
      /^sign\s*in\s+to\s+youtube$/i.test(txt) ||
      /^masuk\s+ke\s+youtube$/i.test(txt)
    ) {
      const rect = h.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 15 && rect.top < window.innerHeight * 0.55) {
        return { active: true, containers: [] };
      }
    }
  }

  return { active: false, containers: [] };
}

function updateMelaliLoginUI() {
  if (!document.body) return;

  const { active, containers } = detectLoginScreen();

  if (active) {
    const bg = buildBackdropElement();
    if (!document.body.contains(bg)) {
      document.body.insertBefore(bg, document.body.firstChild);
    }
    if (!isLoginActive) {
      document.body.classList.add('melali-login-active');
      isLoginActive = true;
    }
    containers.forEach((c) => {
      c.classList.add('melali-login-surface');
      rewriteLoginHeadings(c);
    });
    rewriteLoginHeadings(document.body);
  } else {
    if (isLoginActive) {
      document.body.classList.remove('melali-login-active');
      isLoginActive = false;
    }
    if (bgElement && bgElement.parentNode) {
      bgElement.parentNode.removeChild(bgElement);
    }
  }
}

let scheduled = false;
function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    try {
      updateMelaliLoginUI();
    } catch (e) {}
  }, 120);
}

function initMelaliLoginUI() {
  if (!document.body) {
    setTimeout(initMelaliLoginUI, 150);
    return;
  }

  updateMelaliLoginUI();

  const observer = new MutationObserver(scheduleUpdate);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style', 'hidden']
  });

  window.addEventListener('hashchange', scheduleUpdate);
  setInterval(scheduleUpdate, 1000);
}

// Intercept InnerTube JSON responses for Who's Watching / Sign-In screens before first paint
export function patchMelaliLoginJson(obj, depth = 0) {
  if (!obj || typeof obj !== 'object' || depth > 10) return;

  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      patchMelaliLoginJson(obj[i], depth + 1);
    }
    return;
  }

  const loginKeys = [
    'whoIsWatchingRenderer',
    'accountSelectorRenderer',
    'tvSignInRenderer',
    'signInPageRenderer',
    'signInWelcomePageRenderer',
    'welcomeBackRenderer',
    'profileSelectorRenderer'
  ];

  for (let i = 0; i < loginKeys.length; i++) {
    const k = loginKeys[i];
    if (obj[k] && typeof obj[k] === 'object') {
      rewriteJsonTextField(obj[k].title);
      rewriteJsonTextField(obj[k].headerTitle);
      rewriteJsonTextField(obj[k].heading);
      rewriteJsonTextField(obj[k].header?.title);
      rewriteJsonTextField(obj[k].header?.text);
    }
  }

  // Direct text checks on header/title objects
  if (obj.title && typeof obj.title === 'object') {
    maybeRewriteTextObj(obj.title);
  }
  if (obj.headerTitle && typeof obj.headerTitle === 'object') {
    maybeRewriteTextObj(obj.headerTitle);
  }

  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    // Skip huge unrelated arrays like streamingData or thumbnails
    if (k === 'streamingData' || k === 'formats' || k === 'adaptiveFormats' || k === 'thumbnails' || k === 'trackingParams') {
      continue;
    }
    const v = obj[k];
    if (v && typeof v === 'object') {
      patchMelaliLoginJson(v, depth + 1);
    }
  }
}

function rewriteJsonTextField(field) {
  if (!field || typeof field !== 'object') return;
  if (typeof field.simpleText === 'string') {
    field.simpleText = LOGIN_TEXT_TARGET;
  } else if (Array.isArray(field.runs) && field.runs.length > 0) {
    field.runs = [{ text: LOGIN_TEXT_TARGET }];
  }
}

function maybeRewriteTextObj(field) {
  if (!field || typeof field !== 'object') return;
  if (typeof field.simpleText === 'string' && isLoginHeadingText(field.simpleText)) {
    field.simpleText = LOGIN_TEXT_TARGET;
  } else if (Array.isArray(field.runs) && field.runs.length > 0) {
    const joined = field.runs.map((r) => r && r.text ? r.text : '').join('').trim();
    if (isLoginHeadingText(joined)) {
      field.runs = [{ text: LOGIN_TEXT_TARGET }];
    }
  }
}

setTimeout(() => {
  try {
    initMelaliLoginUI();
  } catch (e) {}
}, 0);
