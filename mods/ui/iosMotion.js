// Melalitube Native Animation Restorer & iOS Smooth Curve Engine — by Adhi
// Fixes YouTube TV Cobalt ARM32 disabling UI animations via `app-quality-root`
// and upgrades list/shelf scroll easing without breaking native YouTube animations.

import { configChangeEmitter, configRead } from '../config.js';

function restoreYouTubeNativeAnimations() {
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

  try {
    if (document.body && document.body.classList.contains('app-quality-root')) {
      document.body.classList.remove('app-quality-root');
    }
  } catch (e) {}
}

function applyIosMotionState(enabled) {
  try {
    if (!document.body) {
      setTimeout(() => applyIosMotionState(enabled), 100);
      return;
    }
    // Always restore YouTube's native UI animations so ARM32 Cobalt doesn't strip them
    restoreYouTubeNativeAnimations();
    if (enabled) {
      document.body.classList.add('melali-ios-motion');
    } else {
      document.body.classList.remove('melali-ios-motion');
    }
  } catch (e) {}
}

function bootMotionEngine() {
  try {
    restoreYouTubeNativeAnimations();
    applyIosMotionState(configRead('enableIosAnimations'));

    // Re-apply once tectonicConfig finishes booting
    let tries = 0;
    const poll = setInterval(() => {
      tries++;
      restoreYouTubeNativeAnimations();
      if ((window.tectonicConfig && window.tectonicConfig.featureSwitches) || tries > 20) {
        clearInterval(poll);
      }
    }, 300);

    // Prevent YouTube TV from re-attaching `app-quality-root` (which disables all animations)
    const watchBody = () => {
      if (!document.body) return setTimeout(watchBody, 120);
      const obs = new MutationObserver(() => {
        try {
          if (document.body.classList.contains('app-quality-root')) {
            document.body.classList.remove('app-quality-root');
          }
        } catch (e) {}
      });
      obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    };
    watchBody();
  } catch (e) {}
}

configChangeEmitter.addEventListener('configChange', (event) => {
  try {
    if (event.detail && event.detail.key === 'enableIosAnimations') {
      applyIosMotionState(Boolean(event.detail.value));
    }
  } catch (e) {}
});

setTimeout(bootMotionEngine, 0);
