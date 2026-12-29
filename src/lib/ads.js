/**
 * Ad network configuration.
 *
 * Keys below are public identifiers (they ship to the browser) taken from the
 * site's ad-unit codes. Each can still be overridden with a Vite env var at
 * build time. Popunder and social-bar scripts are loaded directly in index.html.
 */

function env(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export const adConfig = {
  bannerKey: env(import.meta.env.VITE_ADSTERRA_BANNER_KEY) || '45fb5122a3f44141db392c88b375f298',
  leaderboardKey:
    env(import.meta.env.VITE_ADSTERRA_LEADERBOARD_KEY) || '740cfa9992bc1a8dc079aaa79d77ac8f',
  nativeScriptUrl:
    env(import.meta.env.VITE_ADSTERRA_NATIVE_SCRIPT_URL) ||
    'https://bicea.org/21/344a5358b0753b697ea074165c3cd233',
  nativeContainerId:
    env(import.meta.env.VITE_ADSTERRA_NATIVE_CONTAINER_ID) ||
    'container-344a5358b0753b697ea074165c3cd233',
  socialBarUrl: env(import.meta.env.VITE_ADSTERRA_SOCIAL_BAR_URL),
  popunderUrl: env(import.meta.env.VITE_ADSTERRA_POPUNDER_URL),
  directLinkUrl:
    env(import.meta.env.VITE_ADSTERRA_DIRECT_LINK_URL) || 'https://arwf.org/4/f7fe51ceaf4fc250a1cd352cb154703b',
};

const SAFE_BANNER_KEY = /^[A-Za-z0-9_-]{6,}$/;

export function validBannerKey(key) {
  return SAFE_BANNER_KEY.test(key || '') ? key : '';
}

export function validHttpUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value, window.location.origin);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    // Invalid URL.
  }
  return '';
}

export function hasAnyAdUnit() {
  return Boolean(
    validBannerKey(adConfig.bannerKey) ||
      validBannerKey(adConfig.leaderboardKey) ||
      (validHttpUrl(adConfig.nativeScriptUrl) && adConfig.nativeContainerId),
  );
}

export function bannerSrcDoc(key, width, height) {
  const safeKey = validBannerKey(key);
  if (!safeKey) return '';
  const options = JSON.stringify({
    key: safeKey,
    format: 'iframe',
    height,
    width,
    params: {},
  });
  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body><script type="text/javascript">atOptions = ${options};</script><script data-cfasync="false" type="text/javascript" src="https://bicea.org/22/${encodeURIComponent(safeKey)}/invoke.js"></script></body></html>`;
}

function injectScriptOnce(id, url) {
  if (!url || document.getElementById(id)) return;
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.setAttribute('data-cfasync', 'false');
  script.src = url;
  document.body.appendChild(script);
}

/** Optional site-wide scripts (popunder/social bar are already in index.html). */
export function loadSiteAdScripts() {
  if (typeof document === 'undefined') return;
  const socialUrl = validHttpUrl(adConfig.socialBarUrl);
  const popunderUrl = validHttpUrl(adConfig.popunderUrl);
  if (socialUrl) injectScriptOnce('adsterra-social-bar-extra', socialUrl);
  if (popunderUrl) injectScriptOnce('adsterra-popunder-extra', popunderUrl);
}

/** Per-page scripts should be torn down on client-side navigation. */
export function cleanupPageAdScripts() {
  document.querySelectorAll('[data-reelhint-page-ad]').forEach((node) => node.remove());
}
