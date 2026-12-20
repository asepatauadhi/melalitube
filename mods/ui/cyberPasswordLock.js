// Melalitube Cyber Neon Account Password Lock — by Adhi
// 100% Pure DOM (TrustedTypes-safe, zero innerHTML), TV D-Pad + Numpad + Touch,
// Internet Cyber SFX (jsDelivr CDN + Web Audio fallback), and 3-Stage Portal Morph Unlock!

import { configRead, configWrite } from '../config.js';
import { showToast } from './ytUI.js';

const SFX_BASE = 'https://cdn.jsdelivr.net/gh/asepatauadhi/melalitube@v2.0.8/assets/sfx/';
const SFX_NAMES = ['hover', 'press', 'back', 'error', 'unlock_morph'];
const preloadedAudio = {};
let audioCtx = null;

function preloadCyberSfx() {
  try {
    SFX_NAMES.forEach((name) => {
      if (!preloadedAudio[name]) {
        const a = new Audio(SFX_BASE + name + '.mp3');
        a.preload = 'auto';
        a.crossOrigin = 'anonymous';
        preloadedAudio[name] = a;
      }
    });
  } catch (e) {}
}

function getAudioCtx() {
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch (e) {
    return null;
  }
}

function playSynthFallback(name) {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const tone = (freq, start, dur, type, vol, freqEnd) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now + start);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + start + dur);
      }
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.linearRampToValueAtTime(vol, now + start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    };

    if (name === 'hover') {
      tone(1320, 0, 0.06, 'sine', 0.07, 1680);
    } else if (name === 'press') {
      tone(740, 0, 0.12, 'triangle', 0.14, 1120);
      tone(1480, 0, 0.08, 'sine', 0.07);
    } else if (name === 'back') {
      tone(660, 0, 0.11, 'sine', 0.12, 380);
    } else if (name === 'error') {
      tone(195, 0, 0.14, 'sawtooth', 0.14, 155);
      tone(150, 0.16, 0.22, 'sawtooth', 0.15, 110);
    } else if (name === 'unlock_morph') {
      [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
        tone(f, idx * 0.065, 0.42, 'sine', 0.11);
      });
      tone(85, 0.18, 0.85, 'triangle', 0.18, 280);
    }
  } catch (e) {}
}

function playCyberSfx(name) {
  try {
    if (!configRead('accountPasswordSfx')) return;
    preloadCyberSfx();
    const base = preloadedAudio[name];
    if (base) {
      const clone = base.cloneNode(true);
      clone.volume = name === 'hover' ? 0.55 : 0.85;
      const p = clone.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => playSynthFallback(name));
      }
      return;
    }
    playSynthFallback(name);
  } catch (e) {
    playSynthFallback(name);
  }
}

// Pure SVG helpers (zero innerHTML)
function createSvgEl(tag, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  if (attrs) {
    Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
  }
  return el;
}

function createCyberLockSvg() {
  const svg = createSvgEl('svg', { viewBox: '0 0 100 100', width: 76, height: 76, class: 'cyber-lock-svg' });

  // Outer rotating neon cyber ring
  svg.appendChild(createSvgEl('circle', {
    cx: 50, cy: 50, r: 44,
    fill: 'none', stroke: '#00f5ff', 'stroke-width': 2.2,
    'stroke-dasharray': '18 10 6 10', class: 'cyber-ring-outer'
  }));

  // Inner counter-rotating magenta ring
  svg.appendChild(createSvgEl('circle', {
    cx: 50, cy: 50, r: 35,
    fill: 'none', stroke: '#ff006e', 'stroke-width': 1.6,
    'stroke-dasharray': '10 14', class: 'cyber-ring-inner'
  }));

  // Padlock shackle
  svg.appendChild(createSvgEl('path', {
    d: 'M38 46 V37 C38 29 62 29 62 37 V46',
    fill: 'none', stroke: '#00f5ff', 'stroke-width': 4, 'stroke-linecap': 'round',
    class: 'cyber-shackle'
  }));

  // Padlock body
  svg.appendChild(createSvgEl('rect', {
    x: 32, y: 45, width: 36, height: 27, rx: 6,
    fill: 'rgba(0, 245, 255, 0.14)', stroke: '#00f5ff', 'stroke-width': 3,
    class: 'cyber-lock-body'
  }));

  // Keyhole core
  svg.appendChild(createSvgEl('circle', { cx: 50, cy: 56, r: 3.5, fill: '#ff006e', class: 'cyber-keyhole' }));
  svg.appendChild(createSvgEl('rect', { x: 48.5, y: 58, width: 3, height: 7, rx: 1.5, fill: '#ff006e', class: 'cyber-keyhole' }));

  return svg;
}

function createMelaliMorphEmblem() {
  const svg = createSvgEl('svg', { viewBox: '0 0 120 84', width: 88, height: 62, class: 'cyber-morph-m' });
  svg.appendChild(createSvgEl('rect', { x: 2, y: 2, width: 116, height: 80, rx: 22, fill: '#FF0028' }));
  svg.appendChild(createSvgEl('path', { d: 'M26 64V20h15l19 20 19-20h15v44H79V41L60 61 41 41v23H26z', fill: '#FFFFFF' }));
  svg.appendChild(createSvgEl('path', { d: 'M51 34l18 11-18 11V34z', fill: '#FF0028' }));
  return svg;
}

const KEYPAD_LAYOUT = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['DEL', '0', 'OK']
];

const CYBER_ADHI_POS = [
  { x: 8, y: 12, r: -14, s: 2.2 }, { x: 88, y: 14, r: 16, s: 2.4 },
  { x: 14, y: 84, r: 12, s: 2.6 }, { x: 86, y: 82, r: -18, s: 2.2 },
  { x: 6, y: 50, r: -8, s: 1.8 }, { x: 93, y: 48, r: 10, s: 1.9 }
];

let activeOverlay = null;
let sessionUnlocked = false;
let wasOnAccountPicker = false;
let lockState = null;

export function isCyberLockOpen() {
  return !!activeOverlay;
}

function cleanupOverlay() {
  window.removeEventListener('keydown', handleCyberKeyDown, true);
  window.removeEventListener('keypress', blockPassthrough, true);
  window.removeEventListener('keyup', blockPassthrough, true);
  if (activeOverlay && activeOverlay.parentNode) {
    activeOverlay.parentNode.removeChild(activeOverlay);
  }
  activeOverlay = null;
  lockState = null;
}

function blockPassthrough(ev) {
  if (!activeOverlay) return;
  ev.preventDefault();
  ev.stopPropagation();
  ev.stopImmediatePropagation();
}

function renderSlots() {
  if (!lockState) return;
  const { slotsWrap, entered, targetLen, mode } = lockState;
  while (slotsWrap.firstChild) slotsWrap.removeChild(slotsWrap.firstChild);

  const count = mode === 'set' ? Math.max(4, Math.min(8, Math.max(entered.length, 4))) : Math.max(4, targetLen);
  for (let i = 0; i < count; i++) {
    const slot = document.createElement('div');
    slot.className = 'cyber-pin-slot' + (i < entered.length ? ' filled' : '') + (i === entered.length ? ' current' : '');
    const core = document.createElement('span');
    core.className = 'cyber-pin-core';
    slot.appendChild(core);
    slotsWrap.appendChild(slot);
  }
}

function updateFocus() {
  if (!lockState) return;
  const { buttons, row, col } = lockState;
  for (let r = 0; r < buttons.length; r++) {
    for (let c = 0; c < buttons[r].length; c++) {
      buttons[r][c].classList.toggle('focused', r === row && c === col);
    }
  }
}

function triggerError(msg) {
  if (!lockState || lockState.morphing) return;
  playCyberSfx('error');
  lockState.card.classList.remove('cyber-shake', 'cyber-error');
  // Force reflow for repeatable shake
  void lockState.card.offsetWidth;
  lockState.card.classList.add('cyber-shake', 'cyber-error');
  lockState.statusEl.textContent = msg || 'ACCESS DENIED // PASSWORD SALAH';
  lockState.statusEl.className = 'cyber-status error';
  lockState.badgeStatus.textContent = 'DENIED';
  lockState.badgeStatus.className = 'cyber-hud-state denied';

  setTimeout(() => {
    if (!lockState || lockState.morphing) return;
    lockState.entered = '';
    lockState.card.classList.remove('cyber-error');
    lockState.statusEl.textContent = lockState.defaultHint;
    lockState.statusEl.className = 'cyber-status';
    lockState.badgeStatus.textContent = lockState.mode === 'set' ? 'CONFIG' : 'LOCKED';
    lockState.badgeStatus.className = 'cyber-hud-state';
    renderSlots();
  }, 620);
}

function triggerSuccessMorph(successMsg, onDone) {
  if (!lockState || lockState.morphing) return;
  lockState.morphing = true;
  playCyberSfx('unlock_morph');

  const { overlay, card, statusEl, badgeStatus, morphCore } = lockState;
  statusEl.textContent = successMsg || 'ACCESS GRANTED // WELCOME ADHI';
  statusEl.className = 'cyber-status granted';
  badgeStatus.textContent = 'AUTHENTICATED';
  badgeStatus.className = 'cyber-hud-state granted';

  // Stage 1: Ignite & converge PIN nodes + morph card into glowing circular energy orb
  overlay.classList.add('morph-stage-1');
  card.classList.add('morph-orb');

  // Stage 2: Launch 3 concentric neon shockwaves + 16 radial light shards + Melalitube M hologram
  setTimeout(() => {
    if (!activeOverlay) return;
    overlay.classList.add('morph-stage-2');
    if (morphCore) morphCore.classList.add('ignite');
  }, 240);

  // Stage 3: Portal iris expansion reveal into YouTube TV UI
  setTimeout(() => {
    if (!activeOverlay) return;
    overlay.classList.add('morph-stage-3');
  }, 720);

  // Complete & unmount cleanly
  setTimeout(() => {
    cleanupOverlay();
    if (typeof onDone === 'function') {
      try { onDone(); } catch (e) {}
    }
  }, 1300);
}

function submitEnteredCode() {
  if (!lockState || lockState.morphing) return;
  const code = lockState.entered;
  const savedCode = String(configRead('accountPasswordCode') || '1234');

  if (lockState.mode === 'set') {
    if (code.length < 4) {
      triggerError('MINIMAL 4 DIGIT PASSWORD!');
      return;
    }
    if (!lockState.firstNewCode) {
      playCyberSfx('press');
      lockState.firstNewCode = code;
      lockState.entered = '';
      lockState.titleEl.textContent = 'KONFIRMASI PASSWORD BARU';
      lockState.defaultHint = 'Masukkan ulang password yang sama lalu tekan ✓';
      lockState.statusEl.textContent = lockState.defaultHint;
      lockState.statusEl.className = 'cyber-status';
      renderSlots();
      return;
    }
    if (code !== lockState.firstNewCode) {
      lockState.firstNewCode = null;
      lockState.titleEl.textContent = 'ATUR PASSWORD AKUN';
      lockState.defaultHint = 'Masukkan 4–8 digit password baru lalu tekan ✓';
      triggerError('PASSWORD TIDAK COCOK // ULANGI LAGI');
      return;
    }
    configWrite('accountPasswordCode', code);
    configWrite('enableAccountPassword', true);
    sessionUnlocked = true;
    triggerSuccessMorph('PASSWORD TERSIMPAN // CYBER LOCK AKTIF', () => {
      showToast('Kunci Password Cyber Neon Aktif', 'Password Melalitube berhasil disimpan oleh Adhi.');
    });
    return;
  }

  // 'unlock' or 'preview' mode
  if (code === savedCode) {
    if (lockState.mode === 'unlock') {
      sessionUnlocked = true;
    }
    const cb = lockState.onSuccess;
    triggerSuccessMorph('ACCESS GRANTED // NYEN KEL MELALI JANI?', cb);
  } else {
    triggerError('ACCESS DENIED // PASSWORD SALAH');
  }
}

function activateKey(val) {
  if (!lockState || lockState.morphing) return;
  const btn = lockState.buttons[lockState.row][lockState.col];
  if (btn) {
    btn.classList.remove('pressed');
    void btn.offsetWidth;
    btn.classList.add('pressed');
  }

  if (val === 'DEL') {
    if (lockState.entered.length > 0) {
      playCyberSfx('back');
      lockState.entered = lockState.entered.slice(0, -1);
      renderSlots();
    } else if (lockState.mode === 'set' || lockState.mode === 'preview') {
      playCyberSfx('back');
      cleanupOverlay();
    }
    return;
  }

  if (val === 'OK') {
    submitEnteredCode();
    return;
  }

  // Numeric digit 0-9
  const maxLen = lockState.mode === 'set' ? 8 : Math.max(4, lockState.targetLen);
  if (lockState.entered.length >= maxLen) return;
  playCyberSfx('press');
  lockState.entered += val;
  renderSlots();

  // Auto-submit in unlock/preview mode once exact password length is reached
  if ((lockState.mode === 'unlock' || lockState.mode === 'preview') && lockState.entered.length === lockState.targetLen) {
    setTimeout(() => submitEnteredCode(), 120);
  }
}

function handleCyberKeyDown(ev) {
  if (!activeOverlay || !lockState) return;
  ev.preventDefault();
  ev.stopPropagation();
  ev.stopImmediatePropagation();

  if (lockState.morphing) return;

  const kc = ev.keyCode;
  if (kc === 37) { // Left
    lockState.col = (lockState.col + 2) % 3;
    playCyberSfx('hover');
    updateFocus();
  } else if (kc === 39) { // Right
    lockState.col = (lockState.col + 1) % 3;
    playCyberSfx('hover');
    updateFocus();
  } else if (kc === 38) { // Up
    lockState.row = (lockState.row + 3) % 4;
    playCyberSfx('hover');
    updateFocus();
  } else if (kc === 40) { // Down
    lockState.row = (lockState.row + 1) % 4;
    playCyberSfx('hover');
    updateFocus();
  } else if (kc === 13 || kc === 32) { // OK / Enter
    activateKey(KEYPAD_LAYOUT[lockState.row][lockState.col]);
  } else if (kc >= 48 && kc <= 57) { // Top row 0-9
    activateKey(String(kc - 48));
  } else if (kc >= 96 && kc <= 105) { // Numpad 0-9
    activateKey(String(kc - 96));
  } else if (kc === 8 || kc === 27 || kc === 461 || kc === 10009) { // Back / Esc
    if (lockState.entered.length > 0) {
      activateKey('DEL');
    } else if (lockState.mode === 'set' || lockState.mode === 'preview') {
      playCyberSfx('back');
      cleanupOverlay();
    } else {
      playCyberSfx('error');
    }
  }
}

export function showCyberPasswordModal(mode = 'unlock', onSuccess = null) {
  try {
    if (!document.body) {
      setTimeout(() => showCyberPasswordModal(mode, onSuccess), 150);
      return;
    }
    if (activeOverlay) cleanupOverlay();
    preloadCyberSfx();

    const savedCode = String(configRead('accountPasswordCode') || '1234');
    const overlay = document.createElement('div');
    overlay.id = 'melali-cyber-lock';

    // Perspective Neon Grid Floor + Cyber Scanlines
    const gridFloor = document.createElement('div');
    gridFloor.className = 'cyber-grid-floor';
    overlay.appendChild(gridFloor);

    const scanlines = document.createElement('div');
    scanlines.className = 'cyber-scanlines';
    overlay.appendChild(scanlines);

    // Subtle scattered neon "Adhi" marks in background
    const adhiBg = document.createElement('div');
    adhiBg.className = 'cyber-adhi-marks';
    CYBER_ADHI_POS.forEach((p) => {
      const sp = document.createElement('span');
      sp.className = 'cyber-adhi-mark';
      sp.textContent = 'ADHI';
      sp.style.left = p.x + '%';
      sp.style.top = p.y + '%';
      sp.style.fontSize = p.s + 'rem';
      sp.style.transform = `translate(-50%, -50%) rotate(${p.r}deg)`;
      adhiBg.appendChild(sp);
    });
    overlay.appendChild(adhiBg);

    // Top HUD telemetry bar
    const hud = document.createElement('div');
    hud.className = 'cyber-hud-top';
    const hudLeft = document.createElement('div');
    hudLeft.className = 'cyber-hud-tag';
    hudLeft.textContent = 'MELALITUBE // CYBER ACCESS VAULT • BY ADHI';
    const badgeStatus = document.createElement('div');
    badgeStatus.className = 'cyber-hud-state';
    badgeStatus.textContent = mode === 'set' ? 'CONFIG' : 'LOCKED';
    hud.appendChild(hudLeft);
    hud.appendChild(badgeStatus);
    overlay.appendChild(hud);

    // Morph Portal Core (appears & bursts during Stage 2–3!)
    const morphCore = document.createElement('div');
    morphCore.className = 'cyber-morph-core';
    for (let r = 1; r <= 3; r++) {
      const ring = document.createElement('div');
      ring.className = 'cyber-shockwave cyber-shockwave-' + r;
      morphCore.appendChild(ring);
    }
    const shardsWrap = document.createElement('div');
    shardsWrap.className = 'cyber-shards';
    for (let s = 0; s < 16; s++) {
      const shard = document.createElement('div');
      shard.className = 'cyber-shard';
      shard.style.setProperty('--ang', (s * 22.5) + 'deg');
      shardsWrap.appendChild(shard);
    }
    morphCore.appendChild(shardsWrap);
    const orbGlow = document.createElement('div');
    orbGlow.className = 'cyber-morph-orb-emblem';
    orbGlow.appendChild(createMelaliMorphEmblem());
    morphCore.appendChild(orbGlow);
    overlay.appendChild(morphCore);

    // Central Holographic Neon Vault Card
    const card = document.createElement('div');
    card.id = 'melali-cyber-card';

    // Corner HUD brackets
    ['tl', 'tr', 'bl', 'br'].forEach((pos) => {
      const c = document.createElement('span');
      c.className = 'cyber-corner cyber-corner-' + pos;
      card.appendChild(c);
    });

    const cardInner = document.createElement('div');
    cardInner.className = 'cyber-card-inner';

    const iconWrap = document.createElement('div');
    iconWrap.className = 'cyber-icon-wrap';
    iconWrap.appendChild(createCyberLockSvg());
    cardInner.appendChild(iconWrap);

    const titleEl = document.createElement('h1');
    titleEl.className = 'cyber-title';
    titleEl.textContent = mode === 'set' ? 'ATUR PASSWORD AKUN' : 'NYEN KEL MELALI JANI?';
    cardInner.appendChild(titleEl);

    const defaultHint = mode === 'set'
      ? 'Masukkan 4–8 digit password baru lalu tekan ✓'
      : 'Masukkan Password Akun Melalitube (D-Pad / Angka)';
    const statusEl = document.createElement('div');
    statusEl.className = 'cyber-status';
    statusEl.textContent = defaultHint;
    cardInner.appendChild(statusEl);

    const slotsWrap = document.createElement('div');
    slotsWrap.className = 'cyber-pin-slots';
    cardInner.appendChild(slotsWrap);

    // 3x4 Neon Keypad
    const keypad = document.createElement('div');
    keypad.className = 'cyber-keypad';
    const buttons = [];

    for (let r = 0; r < KEYPAD_LAYOUT.length; r++) {
      const rowBtns = [];
      for (let c = 0; c < KEYPAD_LAYOUT[r].length; c++) {
        const val = KEYPAD_LAYOUT[r][c];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cyber-key' + (val === 'DEL' ? ' cyber-key-del' : val === 'OK' ? ' cyber-key-ok' : '');
        btn.textContent = val === 'DEL' ? '⌫' : val === 'OK' ? '✓' : val;
        btn.addEventListener('click', () => {
          if (!lockState) return;
          lockState.row = r;
          lockState.col = c;
          updateFocus();
          activateKey(val);
        });
        keypad.appendChild(btn);
        rowBtns.push(btn);
      }
      buttons.push(rowBtns);
    }
    cardInner.appendChild(keypad);

    const footer = document.createElement('div');
    footer.className = 'cyber-footer-hint';
    footer.textContent = mode === 'set'
      ? 'Tekan ✓ untuk lanjut • Tekan Back untuk batal'
      : 'MELALITUBE CYBER SECURITY • CRAFTED BY ADHI';
    cardInner.appendChild(footer);

    card.appendChild(cardInner);
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    activeOverlay = overlay;
    lockState = {
      mode,
      overlay,
      card,
      morphCore,
      titleEl,
      statusEl,
      badgeStatus,
      slotsWrap,
      buttons,
      defaultHint,
      entered: '',
      firstNewCode: null,
      targetLen: savedCode.length,
      row: 0,
      col: 0,
      morphing: false,
      onSuccess
    };

    renderSlots();
    updateFocus();
    playCyberSfx('hover');

    window.addEventListener('keydown', handleCyberKeyDown, true);
    window.addEventListener('keypress', blockPassthrough, true);
    window.addEventListener('keyup', blockPassthrough, true);
  } catch (e) {}
}

// Watch account login screen & startup lock cleanly
function isOnAccountPicker() {
  return !!(document.body && document.body.classList.contains('melali-login-active'));
}

function initAccountLockWatcher() {
  try {
    preloadCyberSfx();

    // If user returns to Who's Watching / account picker, require password again on next account entry
    setInterval(() => {
      try {
        if (!configRead('enableAccountPassword')) return;
        const onPicker = isOnAccountPicker();
        if (onPicker) {
          wasOnAccountPicker = true;
          sessionUnlocked = false;
        } else if (wasOnAccountPicker && !sessionUnlocked && !activeOverlay) {
          // User just selected an account from "nyen kel melali jani?" -> trigger Cyber Neon Lock!
          wasOnAccountPicker = false;
          showCyberPasswordModal('unlock');
        }
      } catch (e) {}
    }, 350);

    // Direct startup protection: if app launches straight into logged-in account (skipping picker), lock immediately
    setTimeout(() => {
      try {
        if (configRead('enableAccountPassword') && !sessionUnlocked && !activeOverlay && !isOnAccountPicker()) {
          showCyberPasswordModal('unlock');
        }
      } catch (e) {}
    }, 1800);
  } catch (e) {}
}

setTimeout(initAccountLockWatcher, 200);
