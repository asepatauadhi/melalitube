// Melalitube Native Animation Restorer & Smooth Motion — by Adhi
// CRITICAL FIX: On Cobalt (`window.h5vcc`), YouTube TV requires `app-quality-root`
// to STAY on `document.body` so all native YouTube TV UI animations run at full quality!
// Previously removing `app-quality-root` on Cobalt disabled all YouTube TV animations.

import { configChangeEmitter, configRead, configWrite } from '../config.js';

function applyMotionState(enabled) {
  try {
    if (!document.body) {
      setTimeout(() => applyMotionState(enabled), 100);
      return;
    }
    // One-time migration: ensure Cobalt users aren't stuck with enableFixedUI=true
    // (which strips `app-quality-root` and kills native YouTube TV animations on Cobalt!)
    if (window.h5vcc && !localStorage.getItem('melali_anim_fix_v209')) {
      localStorage.setItem('melali_anim_fix_v209', '1');
      if (configRead('enableFixedUI') === true) {
        configWrite('enableFixedUI', false);
      }
    }

    if (enabled) {
      document.body.classList.add('melali-ios-motion');
    } else {
      document.body.classList.remove('melali-ios-motion');
    }
  } catch (e) {}
}

configChangeEmitter.addEventListener('configChange', (event) => {
  try {
    if (event.detail && event.detail.key === 'enableIosAnimations') {
      applyMotionState(Boolean(event.detail.value));
    }
  } catch (e) {}
});

setTimeout(() => {
  try {
    applyMotionState(configRead('enableIosAnimations'));
  } catch (e) {}
}, 0);
