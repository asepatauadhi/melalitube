import { configRead } from '../config.js';

let style = null;

function ensureStyleElement() {
    if (style && document.head && document.head.contains(style)) return style;
    if (!document.head) return null;
    style = document.createElement('style');
    style.id = 'melalitube-theme-css';
    const existingStyle = document.querySelector('style[nonce]');
    if (existingStyle) {
        const nonce = existingStyle.nonce || existingStyle.getAttribute('nonce');
        if (nonce) style.setAttribute('nonce', nonce);
    }
    document.head.appendChild(style);
    return style;
}

function updateStyle() {
    const el = ensureStyleElement();
    if (!el) {
        setTimeout(updateStyle, 60);
        return;
    }
    el.textContent = `
    body:not(.melali-login-active) ytlr-guide-response yt-focus-container {
        background-color: ${configRead('focusContainerColor')};
    }

    body:not(.melali-login-active) #container {
        background-color: ${configRead('routeColor')} !important;
    }
`;
}

updateStyle();
export default updateStyle;
