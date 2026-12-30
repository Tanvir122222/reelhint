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
    env(import.meta.env.VITE_ADSTERRA_DIRECT_LINK_URL) ||
    'https://arwf.org/4/f7fe51ceaf4fc250a1cd352cb154703b',
};

const SAFE_BANNER_KEY = /^[A-Za-z0-9_-]{6,}$/;
// Adsterra's iframe-banner loader URL from the unit codes (the loader reads the
// global `atOptions` set below and renders the ad inside the container).
const INVOKE_BASE = 'https://bicea.org/22';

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

function injectScriptOnce(id, url) {
  if (!url || document.getElementById(id)) return;
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.setAttribute('data-cfasync', 'false');
  script.src = url;
  document.body.appendChild(script);
}

/** Optional extra site-wide scripts (popunder/social bar are in index.html). */
export function loadSiteAdScripts() {
  if (typeof document === 'undefined') return;
  const socialUrl = validHttpUrl(adConfig.socialBarUrl);
  const popunderUrl = validHttpUrl(adConfig.popunderUrl);
  if (socialUrl) injectScriptOnce('adsterra-social-bar-extra', socialUrl);
  if (popunderUrl) injectScriptOnce('adsterra-popunder-extra', popunderUrl);
}

/* -------------------------- iframe banners -------------------------- */

function waitForAdFrame(container, timeoutMs = 9000) {
  return new Promise((resolve) => {
    const started = Date.now();
    const check = () => {
      const frame = container.querySelector('iframe');
      if (frame) {
        // The loader has already executed and created its frame; let the next
        // queued unit start shortly after so multiple banners on a page don't
        // hold each other up (the frame fills its creative independently).
        window.setTimeout(() => resolve(Boolean(frame.isConnected)), 350);
        return;
      }
      if (Date.now() - started >= timeoutMs) {
        resolve(false);
        return;
      }
      window.setTimeout(check, 250);
    };
    check();
  });
}

// The banner loader reads the global `atOptions` when its script runs, so units
// must be injected one at a time — otherwise two banners on the same page can
// overwrite each other's settings before the script executes.
let bannerQueue = Promise.resolve();

/**
 * Loads a real iframe banner into `container`. Returns a cancel function that
 * prevents a queued unit from starting if the slot unmounts first.
 * `onResult(found)` is called once the unit either rendered a frame or failed
 * (for example when an ad blocker stops the loader) so overlays can bail out.
 */
export function enqueueBanner(container, key, width, height, onResult) {
  const safeKey = validBannerKey(key);
  if (!container || !safeKey) return () => {};
  let cancelled = false;

  bannerQueue = bannerQueue
    .then(
      () =>
        new Promise((resolve) => {
          if (cancelled || !container.isConnected) {
            resolve();
            return;
          }

          container.innerHTML = '';

          const config = document.createElement('script');
          config.type = 'text/javascript';
          config.textContent = `window.atOptions = ${JSON.stringify({
            key: safeKey,
            format: 'iframe',
            height,
            width,
            params: {},
          })};`;

          const loader = document.createElement('script');
          loader.type = 'text/javascript';
          loader.async = true;
          loader.setAttribute('data-cfasync', 'false');
          loader.setAttribute('data-reelhint-banner', safeKey);
          loader.src = `${INVOKE_BASE}/${encodeURIComponent(safeKey)}`;

          let settled = false;
          const finish = (found = false) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(fallback);
            if (typeof onResult === 'function') onResult(Boolean(found));
            resolve();
          };
          const fallback = window.setTimeout(() => finish(false), 12000);
          loader.onload = () => {
            waitForAdFrame(container).then((found) => finish(found), () => finish(false));
          };
          loader.onerror = () => finish(false);

          container.append(config, loader);
        }),
    )
    .catch(() => {});

  return () => {
    cancelled = true;
  };
}

/** Removes leftover banner scripts when a slot unmounts. */
export function cleanupBanner(container) {
  if (!container) return;
  container.querySelectorAll('script').forEach((node) => node.remove());
}
