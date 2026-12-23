import { configRead } from '../config.js';

const style = document.createElement('style');
let css = '';

function updateStyle() {
    css = `
    body:not(.melali-login-active) ytlr-guide-response yt-focus-container {
        background-color: ${configRead('focusContainerColor')};
    }

    body:not(.melali-login-active) #container {
        background-color: ${configRead('routeColor')} !important;
    }
`;
    const existingStyle = document.querySelector('style[nonce]');
    if (existingStyle) {
        existingStyle.textContent += css;
    } else {
        style.textContent = css;
    }
};

document.head.appendChild(style);
updateStyle();
export default updateStyle;
