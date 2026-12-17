// Melalitube iOS Super-Smooth Motion Toggle — by Adhi
// Safely toggles Apple iOS transition curves (`body.melali-ios-motion`)
// without breaking Cobalt layout, virtual-list transforms, or native animations.

import { configChangeEmitter, configRead } from '../config.js';

function applyIosMotionState(enabled) {
  try {
    if (!document.body) {
      setTimeout(() => applyIosMotionState(enabled), 100);
      return;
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
      applyIosMotionState(Boolean(event.detail.value));
    }
  } catch (e) {}
});

setTimeout(() => {
  try {
    applyIosMotionState(configRead('enableIosAnimations'));
  } catch (e) {}
}, 0);
