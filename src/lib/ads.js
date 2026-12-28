/**
 * Adsterra configuration.
 *
 * Ad keys are public identifiers that ship to the browser, so they are read from
 * Vite env vars at build time. Slots only render when a real key is configured;
 * otherwise they render nothing, so there are no empty ad boxes or prompts.
 */

function env(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export const adConfig = {
  bannerKey: env(import.meta.env.VITE_ADSTERRA_BANNER_KEY),
  leaderboardKey: env(import.meta.env.VITE_ADSTERRA_LEADERBOARD_KEY),
  nativeScriptUrl: env(import.meta.env.VITE_ADSTERRA_NATIVE_SCRIPT_URL),
  nativeContainerId: env(import.meta.env.VITE_ADSTERRA_NATIVE_CONTAINER_ID),
  socialBarUrl: env(import.meta.env.VITE_ADSTERRA_SOCIAL_BAR_URL),
  popunderUrl: env(import.meta.env.VITE_ADSTERRA_POPUNDER_URL),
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
      (validHttpUrl(adConfig.nativeScriptUrl) && adConfig.nativeContainerId) ||
      validHttpUrl(adConfig.socialBarUrl) ||
      validHttpUrl(adConfig.popunderUrl),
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
  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body><script type="text/javascript">atOptions = ${options};</script><script type="text/javascript" src="https://www.highperformanceformat.com/${encodeURIComponent(safeKey)}/invoke.js"></script></body></html>`;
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

/** Site-wide ad scripts, injected once when real script URLs are configured. */
export function loadSiteAdScripts() {
  if (typeof document === 'undefined') return;
  const socialUrl = validHttpUrl(adConfig.socialBarUrl);
  const popunderUrl = validHttpUrl(adConfig.popunderUrl);
  if (socialUrl) injectScriptOnce('adsterra-social-bar', socialUrl);
  if (popunderUrl) injectScriptOnce('adsterra-popunder', popunderUrl);
}

/** Per-page scripts should be torn down on client-side navigation. */
export function cleanupPageAdScripts() {
  document.querySelectorAll('[data-reelhint-page-ad]').forEach((node) => node.remove());
}
