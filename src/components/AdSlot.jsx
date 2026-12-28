import { useEffect, useMemo, useRef } from 'react';
import {
  adConfig,
  bannerSrcDoc,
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

function AdFrame({ adKey, width, height }) {
  const srcDoc = useMemo(() => bannerSrcDoc(adKey, width, height), [adKey, width, height]);
  return (
    <iframe
      className="ad-frame"
      title="Advertisement"
      width={width}
      height={height}
      srcDoc={srcDoc}
      scrolling="no"
      loading="lazy"
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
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

/**
 * AdSlot renders real ad units once their keys are configured in the build
 * environment. When no keys are present (or in development) it renders
 * nothing at all, so visitors never see placeholder boxes or prompts.
 */
export default function AdSlot({ type = 'responsive', className = '' }) {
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

  if (type === 'responsive') {
    const leaderboardKey = keyFor('leaderboard');
    const bannerKey = keyFor('banner');
    if (!leaderboardKey && !bannerKey) return null;

    return (
      <aside className={`ad-slot ad-slot-responsive ${className}`.trim()} aria-label="Advertisement">
        <span className="ad-label">Advertisement</span>
        <div className="ad-responsive">
          {leaderboardKey && (
            <div className="ad-desktop">
              <AdFrame adKey={leaderboardKey} width={728} height={90} />
            </div>
          )}
          {bannerKey && (
            <div className={leaderboardKey ? 'ad-mobile' : 'ad-banner-inline'}>
              <AdFrame adKey={bannerKey} width={300} height={250} />
            </div>
          )}
        </div>
      </aside>
    );
  }

  const size = SIZES[type];
  if (!size) return null;
  const adKey = keyFor(type);
  if (!adKey) return null;

  return (
    <aside className={`ad-slot ad-slot-${type} ${className}`.trim()} aria-label="Advertisement">
      <span className="ad-label">Advertisement</span>
      <AdFrame adKey={adKey} width={size.width} height={size.height} />
    </aside>
  );
}
