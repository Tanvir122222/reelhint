import { useEffect, useRef } from 'react';
import { useMediaQuery } from '../lib/hooks.js';
import {
  adConfig,
  cleanupBanner,
  enqueueBanner,
  loadSiteAdScripts,
  validBannerKey,
  validHttpUrl,
} from '../lib/ads.js';

const SIZES = {
  banner: { width: 300, height: 250 },
  leaderboard: { width: 728, height: 90 },
};

function keyFor(type) {
  if (type === 'banner') return validBannerKey(adConfig.bannerKey);
  if (type === 'leaderboard') return validBannerKey(adConfig.leaderboardKey);
  return '';
}

/** Directly injects an Adsterra iframe banner into the real page (no nested iframe). */
function BannerUnit({ adKey, width, height }) {
  const holderRef = useRef(null);

  useEffect(() => {
    const holder = holderRef.current;
    if (!holder || !adKey) return undefined;
    const cancel = enqueueBanner(holder, adKey, width, height);
    return () => {
      cancel();
      cleanupBanner(holder);
    };
  }, [adKey, width, height]);

  return (
    <div
      ref={holderRef}
      className="ad-banner-holder"
      style={{ width, height, maxWidth: '100%' }}
      aria-hidden="true"
    />
  );
}

function NativeAd() {
  const wrapRef = useRef(null);
  const scriptUrl = validHttpUrl(adConfig.nativeScriptUrl);
  const containerId = adConfig.nativeContainerId;

  useEffect(() => {
    const wrapper = wrapRef.current;
    if (!wrapper || !scriptUrl || !containerId) return undefined;
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.setAttribute('data-reelhint-page-ad', 'native');
    script.src = scriptUrl;
    // The ad network snippet expects the container to exist before invoke.js runs.
    wrapper.appendChild(script);
    return () => {
      script.remove();
    };
  }, [scriptUrl, containerId]);

  return (
    <div className="ad-native" ref={wrapRef}>
      <div id={containerId} />
    </div>
  );
}

function BannerShell({ type, className, width, height, children }) {
  return (
    <aside
      className={`ad-slot ad-slot-${type}${className ? ` ${className}` : ''}`}
      aria-label="Advertisement"
      style={{ '--ad-w': `${width}px`, '--ad-h': `${height}px` }}
    >
      <span className="ad-label">Advertisement</span>
      <div className="ad-unit" style={{ width, height }}>
        {children}
      </div>
    </aside>
  );
}

/**
 * AdSlot renders real ad units. Each slot loads only its visible size; nothing
 * is rendered for a slot that has no key configured.
 */
export default function AdSlot({ type = 'responsive', className = '' }) {
  const isDesktop = useMediaQuery('(min-width: 800px)');

  useEffect(() => {
    loadSiteAdScripts();
  }, []);

  if (type === 'native') {
    const configured = Boolean(validHttpUrl(adConfig.nativeScriptUrl) && adConfig.nativeContainerId);
    if (!configured) return null;
    return (
      <aside className={`ad-slot ad-slot-native ${className}`.trim()} aria-label="Advertisement">
        <span className="ad-label">Advertisement</span>
        <NativeAd />
      </aside>
    );
  }

  if (type === 'direct') {
    const href = validHttpUrl(adConfig.directLinkUrl);
    if (!href) return null;
    return (
      <aside className={`ad-slot ad-slot-direct ${className}`.trim()} aria-label="Sponsored">
        <span className="ad-label">Sponsored</span>
        <a className="ad-direct-card" href={href} target="_blank" rel="sponsored noopener noreferrer">
          <span className="ad-direct-copy">
            <strong>Today&rsquo;s sponsored offer</strong>
            <span>Hand-picked promotion from our sponsor.</span>
          </span>
          <span className="ad-direct-cta">
            Open offer <span aria-hidden="true">&rarr;</span>
          </span>
        </a>
      </aside>
    );
  }

  if (type === 'responsive') {
    const active = isDesktop ? 'leaderboard' : 'banner';
    const adKey = keyFor(active);
    if (!adKey) return null;
    const size = SIZES[active];
    return (
      <BannerShell type="responsive" className={className} width={size.width} height={size.height}>
        <BannerUnit key={active} adKey={adKey} width={size.width} height={size.height} />
      </BannerShell>
    );
  }

  const size = SIZES[type];
  if (!size) return null;
  const adKey = keyFor(type);
  if (!adKey) return null;

  return (
    <BannerShell type={type} className={className} width={size.width} height={size.height}>
      <BannerUnit adKey={adKey} width={size.width} height={size.height} />
    </BannerShell>
  );
}
