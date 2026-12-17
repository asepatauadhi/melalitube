// Melalitube iOS Super-Smooth Anti-Lag Motion Engine — by Adhi
// Unlocks Cobalt's full 60fps list/scroll pipeline and toggles GPU-only
// Apple iOS / tvOS spring animations (`transform` & `opacity` only).

import { configChangeEmitter, configRead } from '../config.js';

function unlockCobaltSmoothEngine() {
  try {
    if (window.tectonicConfig) {
      if (window.tectonicConfig.featureSwitches) {
        window.tectonicConfig.featureSwitches.isLimitedMemory = false;
        window.tectonicConfig.featureSwitches.enableAnimations = true;
        window.tectonicConfig.featureSwitches.enableOnScrollLinearAnimation = true;
        window.tectonicConfig.featureSwitches.enableListAnimations = true;
      }
      if (window.tectonicConfig.clientData) {
        window.tectonicConfig.clientData.legacyApplicationQuality = 'full-animation';
      }
    }
  } catch (e) {}
}

function applyIosMotionState(enabled) {
  try {
    if (!document.body) {
      setTimeout(() => applyIosMotionState(enabled), 80);
      return;
    }
    if (enabled) {
      document.body.classList.add('melali-ios-motion');
      document.body.classList.remove('app-quality-root');
      unlockCobaltSmoothEngine();
    } else {
      document.body.classList.remove('melali-ios-motion');
    }
  } catch (e) {}
}

function initIosMotion() {
  try {
    const enabled = configRead('enableIosAnimations');
    if (enabled) {
      unlockCobaltSmoothEngine();
    }
    applyIosMotionState(enabled);

    // Keep Cobalt from re-adding low-quality throttling class while iOS motion is enabled
    if (document.body) {
      const obs = new MutationObserver(() => {
        try {
          if (configRead('enableIosAnimations')) {
            if (!document.body.classList.contains('melali-ios-motion')) {
              document.body.classList.add('melali-ios-motion');
            }
            if (document.body.classList.contains('app-quality-root')) {
              document.body.classList.remove('app-quality-root');
            }
          }
        } catch (e) {}
      });
      obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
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

setTimeout(initIosMotion, 0);
