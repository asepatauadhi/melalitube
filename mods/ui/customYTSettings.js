import { SettingActionRenderer, SettingsCategory } from './ytUI.js';
import { t } from 'i18next';

const MELALI_SETTINGS_LOGO_URL = 'https://cdn.jsdelivr.net/gh/asepatauadhi/melalitube@v2.0.7/assets/melalitube-settings-logo.png';
const SAD_YOUTUBE_LOGO_URL = 'https://cdn.jsdelivr.net/gh/asepatauadhi/melalitube@v2.0.7/assets/sad-youtube-logo.png';
const PREMIUM_ROAST_TEXT = 'Why would u need yt premium, when u have melalitube';

const PREMIUM_MATCH_RE = /youtube\s*premium|get\s*premium|dapatkan\s*(youtube\s*)?premium|try\s*premium|coba\s*premium|yt\s*premium|paid_membership|unlimited|premium_upsell|langganan\s*berbayar|purchases?\s*and\s*memberships?/i;

function extractText(field) {
    if (!field) return '';
    if (typeof field === 'string') return field;
    if (typeof field.simpleText === 'string') return field.simpleText;
    if (Array.isArray(field.runs)) {
        return field.runs.map(r => (r && r.text) ? r.text : '').join('');
    }
    return '';
}

function setTextField(field, text) {
    if (!field || typeof field !== 'object') {
        return { runs: [{ text }] };
    }
    if (typeof field.simpleText === 'string') {
        field.simpleText = text;
    } else {
        field.runs = [{ text }];
    }
    return field;
}

function isPremiumSettingNode(node) {
    if (!node || typeof node !== 'object') return false;
    const textParts = [
        extractText(node.title),
        extractText(node.summary),
        extractText(node.actionLabel),
        extractText(node.subtitle),
        typeof node.itemId === 'string' ? node.itemId : '',
        typeof node.categoryId === 'string' ? node.categoryId : '',
        node.serviceEndpoint?.browseEndpoint?.browseId || '',
        node.navigationEndpoint?.browseEndpoint?.browseId || ''
    ].join(' ');

    if (!textParts || /melalitube|tizentube/i.test(textParts)) return false;
    return PREMIUM_MATCH_RE.test(textParts);
}

function patchPremiumNode(node) {
    node.title = setTextField(node.title, PREMIUM_ROAST_TEXT);
    node.summary = setTextField(node.summary, PREMIUM_ROAST_TEXT);
    if (node.subtitle) {
        node.subtitle = setTextField(node.subtitle, PREMIUM_ROAST_TEXT);
    }
    if (node.actionLabel) {
        node.actionLabel = setTextField(node.actionLabel, 'Melalitube Premium');
    }
    node.thumbnail = {
        thumbnails: [
            {
                url: SAD_YOUTUBE_LOGO_URL
            }
        ]
    };
    const openMelaliCmd = {
        customAction: {
            action: 'TT_SETTINGS_SHOW',
            parameters: []
        }
    };
    if (node.serviceEndpoint) {
        node.serviceEndpoint = openMelaliCmd;
    }
    if (node.navigationEndpoint) {
        node.navigationEndpoint = openMelaliCmd;
    }
    if (node.action) {
        node.action = openMelaliCmd;
    }
}

function patchPremiumSettingsItems(items) {
    if (!Array.isArray(items)) return;
    for (let i = 0; i < items.length; i++) {
        const entry = items[i];
        if (!entry || typeof entry !== 'object') continue;

        const cat = entry.settingCategoryCollectionRenderer;
        if (cat) {
            const catIsPremium = isPremiumSettingNode(cat);
            if (catIsPremium && cat.title) {
                cat.title = setTextField(cat.title, PREMIUM_ROAST_TEXT);
            }
            if (Array.isArray(cat.items)) {
                for (let j = 0; j < cat.items.length; j++) {
                    const sub = cat.items[j];
                    if (!sub || typeof sub !== 'object') continue;
                    const rendererKey = Object.keys(sub).find(k => sub[k] && typeof sub[k] === 'object');
                    if (!rendererKey) continue;
                    const renderer = sub[rendererKey];
                    if (catIsPremium || isPremiumSettingNode(renderer)) {
                        patchPremiumNode(renderer);
                    }
                }
            }
            continue;
        }

        const rendererKey = Object.keys(entry).find(k => entry[k] && typeof entry[k] === 'object');
        if (rendererKey && isPremiumSettingNode(entry[rendererKey])) {
            patchPremiumNode(entry[rendererKey]);
        }
    }
}

function PatchSettings(settingsObject) {
    if (!settingsObject || !Array.isArray(settingsObject.items)) return;

    // 1. Roast YouTube Premium setting with sad YouTube logo & funny message
    try {
        patchPremiumSettingsItems(settingsObject.items);
    } catch (e) {}

    // 2. Add Melalitube Settings at the top with its own custom Melalitube logo
    const melalitubeOpenAction = SettingActionRenderer(
        t('settings.ttSettings.title'),
        'tizentube_open_action',
        {
            customAction: {
                action: 'TT_SETTINGS_SHOW',
                parameters: []
            }
        },
        t('settings.ttSettings.summary'),
        MELALI_SETTINGS_LOGO_URL
    );

    const melalitubeCategory = SettingsCategory(
        'tizentube_category',
        [melalitubeOpenAction]
    );
    settingsObject.items.unshift(melalitubeCategory);
}

export {
    PatchSettings
};
