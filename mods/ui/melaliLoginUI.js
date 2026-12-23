// Melalitube Epic Fire & Adhi Login Screen — Crafted by Adhi
// Fixes invisible login background by transparently lifting opaque YT wrapper ancestors,
// renders 100% GPU-composited multi-layer fire flames + rising embers + scattered "Adhi",
// rewrites login heading to "nyen kel melali jani?", and transitions out like butter (zero lag).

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
  'ytlr-who-is-watching-page',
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

// Balanced scattered "Adhi" typographic field across the volcanic sky (28 nodes)
const ADHI_SCATTER_NODES = [
  { x: 6,  y: 8,  size: 2.8, rot: -16, style: 'outline', weight: 800, op: 0.24, delay: 0.0 },
  { x: 22, y: 12, size: 1.7, rot: 12,  style: 'gold',    weight: 700, op: 0.16, delay: 1.1 },
  { x: 40, y: 7,  size: 3.4, rot: -8,  style: 'fire',    weight: 900, op: 0.22, delay: 2.2 },
  { x: 59, y: 10, size: 2.0, rot: 18,  style: 'gold',    weight: 700, op: 0.15, delay: 0.7 },
  { x: 76, y: 8,  size: 3.1, rot: -14, style: 'outline', weight: 800, op: 0.24, delay: 2.9 },
  { x: 92, y: 14, size: 2.2, rot: 11,  style: 'fire',    weight: 800, op: 0.22, delay: 1.6 },

  { x: 10, y: 28, size: 1.9, rot: 16,  style: 'fire',    weight: 700, op: 0.20, delay: 2.0 },
  { x: 28, y: 26, size: 3.6, rot: -20, style: 'outline', weight: 900, op: 0.18, delay: 0.5 },
  { x: 49, y: 24, size: 1.6, rot: 9,   style: 'gold',    weight: 600, op: 0.14, delay: 3.2 },
  { x: 69, y: 27, size: 2.7, rot: -11, style: 'gold',    weight: 800, op: 0.16, delay: 1.3 },
  { x: 88, y: 29, size: 3.0, rot: 19,  style: 'outline', weight: 800, op: 0.20, delay: 2.5 },

  { x: 5,  y: 48, size: 3.3, rot: -12, style: 'gold',    weight: 900, op: 0.15, delay: 1.5 },
  { x: 20, y: 49, size: 1.8, rot: 15,  style: 'outline', weight: 700, op: 0.22, delay: 2.7 },
  { x: 37, y: 45, size: 2.4, rot: -22, style: 'fire',    weight: 800, op: 0.19, delay: 0.8 },
  { x: 63, y: 46, size: 2.2, rot: 14,  style: 'outline', weight: 800, op: 0.20, delay: 1.9 },
  { x: 82, y: 49, size: 3.2, rot: -15, style: 'fire',    weight: 900, op: 0.22, delay: 0.4 },
  { x: 95, y: 46, size: 1.7, rot: 12,  style: 'gold',    weight: 600, op: 0.16, delay: 3.0 },

  { x: 9,  y: 67, size: 2.5, rot: 17,  style: 'outline', weight: 800, op: 0.22, delay: 2.6 },
  { x: 26, y: 69, size: 1.8, rot: -13, style: 'gold',    weight: 700, op: 0.15, delay: 0.6 },
  { x: 45, y: 66, size: 3.0, rot: 10,  style: 'fire',    weight: 800, op: 0.18, delay: 1.8 },
  { x: 67, y: 68, size: 2.1, rot: -19, style: 'fire',    weight: 700, op: 0.21, delay: 1.2 },
  { x: 86, y: 66, size: 3.4, rot: 8,   style: 'outline', weight: 900, op: 0.20, delay: 3.4 },

  { x: 7,  y: 84, size: 2.8, rot: -18, style: 'fire',    weight: 800, op: 0.24, delay: 1.7 },
  { x: 25, y: 86, size: 2.2, rot: 14,  style: 'outline', weight: 800, op: 0.22, delay: 2.9 },
  { x: 46, y: 84, size: 1.9, rot: -9,  style: 'gold',    weight: 700, op: 0.18, delay: 0.9 },
  { x: 66, y: 86, size: 2.9, rot: 16,  style: 'fire',    weight: 900, op: 0.22, delay: 2.3 },
  { x: 84, y: 84, size: 2.3, rot: -12, style: 'gold',    weight: 700, op: 0.18, delay: 1.1 },
  { x: 94, y: 87, size: 1.7, rot: 15,  style: 'outline', weight: 700, op: 0.20, delay: 3.1 }
];

// 10 layered GPU-composited fire plumes across the bottom horizon
const FIRE_PLUMES = [
  { left: -4,  w: 24, h: 42, tier: 'back',  dur: 3.4, delay: 0.0 },
  { left: 12,  w: 22, h: 48, tier: 'front', dur: 2.7, delay: 0.4 },
  { left: 26,  w: 26, h: 44, tier: 'back',  dur: 3.8, delay: 0.9 },
  { left: 40,  w: 20, h: 52, tier: 'core',  dur: 2.4, delay: 0.2 },
  { left: 52,  w: 24, h: 46, tier: 'front', dur: 2.9, delay: 0.7 },
  { left: 66,  w: 26, h: 50, tier: 'back',  dur: 3.5, delay: 1.2 },
  { left: 79,  w: 22, h: 45, tier: 'core',  dur: 2.6, delay: 0.5 },
  { left: 88,  w: 24, h: 40, tier: 'front', dur: 3.1, delay: 1.0 },
  { left: 20,  w: 18, h: 36, tier: 'core',  dur: 2.2, delay: 1.4 },
  { left: 60,  w: 18, h: 38, tier: 'core',  dur: 2.5, delay: 0.8 }
];

// 22 rising glowing fire sparks / embers (100% transform + opacity GPU only)
const FIRE_EMBERS = [
  { x: 5,  sz: 5, dur: 4.4, delay: 0.0, dx: 28 },
  { x: 11, sz: 4, dur: 5.2, delay: 1.2, dx: -22 },
  { x: 17, sz: 6, dur: 3.9, delay: 0.6, dx: 34 },
  { x: 23, sz: 3, dur: 5.6, delay: 2.1, dx: -18 },
  { x: 29, sz: 5, dur: 4.1, delay: 0.3, dx: 26 },
  { x: 35, sz: 4, dur: 4.8, delay: 1.7, dx: -30 },
  { x: 41, sz: 7, dur: 3.6, delay: 0.9, dx: 22 },
  { x: 47, sz: 4, dur: 5.4, delay: 2.5, dx: -24 },
  { x: 52, sz: 6, dur: 4.0, delay: 0.2, dx: 32 },
  { x: 58, sz: 3, dur: 5.8, delay: 1.4, dx: -16 },
  { x: 63, sz: 5, dur: 4.3, delay: 0.8, dx: 24 },
  { x: 69, sz: 6, dur: 3.7, delay: 2.0, dx: -28 },
  { x: 74, sz: 4, dur: 5.1, delay: 0.5, dx: 20 },
  { x: 79, sz: 5, dur: 4.2, delay: 1.6, dx: -26 },
  { x: 84, sz: 7, dur: 3.8, delay: 0.1, dx: 30 },
  { x: 89, sz: 4, dur: 5.0, delay: 2.3, dx: -20 },
  { x: 94, sz: 5, dur: 4.5, delay: 1.1, dx: -18 },
  { x: 14, sz: 3, dur: 4.9, delay: 2.8, dx: 18 },
  { x: 38, sz: 5, dur: 4.6, delay: 3.1, dx: -22 },
  { x: 56, sz: 4, dur: 4.4, delay: 2.6, dx: 26 },
  { x: 72, sz: 3, dur: 5.3, delay: 3.4, dx: -14 },
  { x: 91, sz: 6, dur: 3.9, delay: 1.9, dx: -28 }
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
  rect.setAttribute('fill', '#FF1800');
  svg.appendChild(rect);

  const mPath = document.createElementNS(ns, 'path');
  mPath.setAttribute('d', 'M26 64V20h15l19 20 19-20h15v44H79V41L60 61 41 41v23H26z');
  mPath.setAttribute('fill', '#FFFFFF');
  svg.appendChild(mPath);

  const playPath = document.createElementNS(ns, 'path');
  playPath.setAttribute('d', 'M51 34l18 11-18 11V34z');
  playPath.setAttribute('fill', '#FF1800');
  svg.appendChild(playPath);

  return svg;
}

let bgElement = null;
let isLoginActive = false;
let exitTimeout = null;
const liftedElements = new Map(); // element -> { bg, bgColor }

function buildBackdropElement() {
  if (bgElement && document.body && document.body.contains(bgElement)) {
    return bgElement;
  }

  const root = document.createElement('div');
  root.id = 'melali-login-bg';
  root.setAttribute('aria-hidden', 'true');

  // 1. Ambient Volcanic Heat Glow & Subtle Grid
  const atmosphere = document.createElement('div');
  atmosphere.className = 'melali-fire-atmosphere';
  const heatGlow = document.createElement('div');
  heatGlow.className = 'melali-heat-glow';
  const grid = document.createElement('div');
  grid.className = 'melali-bg-grid';
  atmosphere.appendChild(heatGlow);
  atmosphere.appendChild(grid);
  root.appendChild(atmosphere);

  // 2. Scattered "Adhi" Fiery Watermarks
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

  // 3. Multi-Layer GPU Fire Plumes along bottom horizon
  const fireStage = document.createElement('div');
  fireStage.className = 'melali-fire-stage';
  for (let i = 0; i < FIRE_PLUMES.length; i++) {
    const f = FIRE_PLUMES[i];
    const plume = document.createElement('div');
    plume.className = `melali-flame melali-flame-${f.tier}`;
    plume.style.left = `${f.left}%`;
    plume.style.width = `${f.w}vw`;
    plume.style.height = `${f.h}vh`;
    plume.style.animationDuration = `${f.dur}s`;
    plume.style.animationDelay = `-${f.delay}s`;
    fireStage.appendChild(plume);
  }
  const horizonGlow = document.createElement('div');
  horizonGlow.className = 'melali-fire-horizon';
  fireStage.appendChild(horizonGlow);
  root.appendChild(fireStage);

  // 4. Rising Fire Sparks / Embers
  const emberLayer = document.createElement('div');
  emberLayer.className = 'melali-ember-layer';
  for (let i = 0; i < FIRE_EMBERS.length; i++) {
    const e = FIRE_EMBERS[i];
    const spark = document.createElement('span');
    spark.className = 'melali-ember';
    spark.style.left = `${e.x}%`;
    spark.style.width = `${e.sz}px`;
    spark.style.height = `${e.sz}px`;
    spark.style.animationDuration = `${e.dur}s`;
    spark.style.animationDelay = `-${e.delay}s`;
    spark.style.setProperty('--ember-dx', `${e.dx}px`);
    emberLayer.appendChild(spark);
  }
  root.appendChild(emberLayer);

  // 5. Top-Left Melalitube Brand Pill & Bottom-Right Credit Pill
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

// Make opaque fullscreen wrapper divs transparent so #melali-login-bg ALWAYS shines through!
function makeElementTransparent(el) {
  if (!el || el === document.body || el === document.documentElement || el.id === 'melali-login-bg') return;
  if (el.closest && el.closest('#melali-login-bg')) return;
  if (!liftedElements.has(el)) {
    liftedElements.set(el, {
      bg: el.style.getPropertyValue('background'),
      bgPri: el.style.getPropertyPriority('background'),
      bgColor: el.style.getPropertyValue('background-color'),
      bgColorPri: el.style.getPropertyPriority('background-color')
    });
  }
  el.style.setProperty('background', 'transparent', 'important');
  el.style.setProperty('background-color', 'transparent', 'important');
}

function liftOpaqueLoginAncestors(anchorEl) {
  // 1. Walk up from anchorEl to body making every ancestor transparent
  let cur = anchorEl;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    makeElementTransparent(cur);
    cur = cur.parentElement;
  }

  // 2. Also clear any fullscreen opaque dark backdrop layer inside #container / ytlr-app
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const wrappers = document.querySelectorAll('#container, #container > *, ytlr-app, ytlr-app > *, ytlr-app > * > *, [class*="Page"], [class*="Background"], [class*="Backdrop"]');
  for (let i = 0; i < wrappers.length; i++) {
    const el = wrappers[i];
    if (el.id === 'melali-login-bg' || (el.closest && el.closest('#melali-login-bg'))) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width >= vw * 0.8 && rect.height >= vh * 0.8) {
      const cs = window.getComputedStyle(el);
      if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') {
        makeElementTransparent(el);
      }
    }
  }
}

function restoreLiftedAncestors() {
  liftedElements.forEach((orig, el) => {
    try {
      if (orig.bg) el.style.setProperty('background', orig.bg, orig.bgPri);
      else el.style.removeProperty('background');
      if (orig.bgColor) el.style.setProperty('background-color', orig.bgColor, orig.bgColorPri);
      else el.style.removeProperty('background-color');
    } catch (e) {}
  });
  liftedElements.clear();
}

function isElementVisible(el) {
  if (!el || !el.getBoundingClientRect) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 80 && rect.height > 80;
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
  if (!scopeRoot) return null;
  let matchedEl = null;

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
      if (!matchedEl) matchedEl = el;
      continue;
    }

    if (isLoginHeadingText(txt)) {
      if (el.closest && el.closest('ytlr-guide-response, ytlr-guide-entry-renderer, ytlr-pivot-bar-renderer')) {
        continue;
      }
      el.textContent = LOGIN_TEXT_TARGET;
      el.classList.add('melali-login-heading');
      if (!matchedEl) matchedEl = el;
    }
  }

  return matchedEl;
}

function detectLoginScreen() {
  if (isVideoActivelyPlaying()) return { active: false, containers: [], anchor: null };

  const containers = findActiveLoginContainers();
  if (containers.length > 0) {
    return { active: true, containers, anchor: containers[0] };
  }

  const hash = (window.location.hash || '').toLowerCase();
  if (
    hash.includes('who_is_watching') ||
    hash.includes('whos_watching') ||
    hash.includes('account_selector') ||
    hash.includes('sign_in') ||
    hash.includes('signin')
  ) {
    return { active: true, containers: [], anchor: document.getElementById('container') };
  }

  const headings = document.querySelectorAll('h1, h2, yt-formatted-string, [class*="Title"], [class*="Header"], [class*="title"]');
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
      if (rect.width > 40 && rect.height > 14 && rect.top < window.innerHeight * 0.6) {
        return { active: true, containers: [], anchor: h };
      }
    }
  }

  return { active: false, containers: [], anchor: null };
}

function updateMelaliLoginUI() {
  if (!document.body) return;

  const { active, containers, anchor } = detectLoginScreen();

  if (active) {
    if (exitTimeout) {
      clearTimeout(exitTimeout);
      exitTimeout = null;
    }
    const bg = buildBackdropElement();
    bg.classList.remove('melali-login-exiting');
    if (!document.body.contains(bg)) {
      document.body.insertBefore(bg, document.body.firstChild);
    }
    if (!isLoginActive) {
      document.body.classList.add('melali-login-active');
      isLoginActive = true;
    }
    let headingAnchor = anchor;
    containers.forEach((c) => {
      c.classList.add('melali-login-surface');
      const m = rewriteLoginHeadings(c);
      if (m) headingAnchor = m;
    });
    const bodyMatch = rewriteLoginHeadings(document.body);
    if (bodyMatch) headingAnchor = bodyMatch;

    // Guarantee #melali-login-bg shines visibly behind every YouTube TV wrapper div!
    liftOpaqueLoginAncestors(headingAnchor);
  } else if (isLoginActive) {
    isLoginActive = false;
    document.body.classList.remove('melali-login-active');
    restoreLiftedAncestors();

    // Super-smooth cinematic fade-out transition when entering YouTube Home!
    if (bgElement) {
      bgElement.classList.add('melali-login-exiting');
      exitTimeout = setTimeout(() => {
        if (bgElement && bgElement.parentNode && !isLoginActive) {
          bgElement.parentNode.removeChild(bgElement);
        }
        exitTimeout = null;
      }, 540);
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
  }, 110);
}

function initMelaliLoginUI() {
  if (!document.body) {
    setTimeout(initMelaliLoginUI, 120);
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
  setInterval(scheduleUpdate, 750);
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

  if (obj.title && typeof obj.title === 'object') {
    maybeRewriteTextObj(obj.title);
  }
  if (obj.headerTitle && typeof obj.headerTitle === 'object') {
    maybeRewriteTextObj(obj.headerTitle);
  }

  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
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
    const joined = field.runs.map((r) => (r && r.text ? r.text : '')).join('').trim();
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
