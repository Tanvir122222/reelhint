import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { adConfig, cleanupBanner, enqueueBanner, validBannerKey } from '../lib/ads.js';
import { useEscape, useScrollLock } from '../lib/hooks.js';
import { IconClose } from './Icons.jsx';

const POPUP_SIZE = { width: 300, height: 250 };

/**
 * Settings for the repeat ad popup. It shows a real Adsterra 300x250 unit and
 * re-appears on first load, on every page change, on a timer while the visitor
 * stays on the same page, and when they return to the tab after being away —
 * so closing it never disables it for good.
 */
const SETTINGS = {
  showOnFirstLoad: true,
  firstLoadDelayMs: 1200,
  showOnNavigate: true,
  showOnReturnToTab: true,
  minTimeAwayMs: 1200,
  repeatOnSamePage: true,
  repeatIntervalMs: 30000,
};

function AdPopupDialog({ onClose }) {
  const backdropRef = useRef(null);
  const holderRef = useRef(null);
  const closeRef = useRef(null);
  const [adFrameReady, setAdFrameReady] = useState(false);
  const adKey = validBannerKey(adConfig.bannerKey);

  useEscape(true, onClose);
  useScrollLock(true);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  // Keep the popup above the popunder's invisible click layer: if any script
  // appends a node to <body> while the popup is open, move the popup back to
  // the end of <body> so its buttons stay clickable.
  useEffect(() => {
    const node = backdropRef.current;
    if (!node) return undefined;
    const keepOnTop = () => {
      if (node.isConnected && node.nextSibling) document.body.appendChild(node);
    };
    const observer = new MutationObserver(keepOnTop);
    observer.observe(document.body, { childList: true });
    keepOnTop();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const holder = holderRef.current;
    if (!holder || !adKey) {
      onClose();
      return undefined;
    }
    let active = true;
    // Hide the loading shimmer as soon as the ad frame is injected.
    const frameObserver = new MutationObserver(() => {
      if (holder.querySelector('iframe')) setAdFrameReady(true);
    });
    frameObserver.observe(holder, { childList: true, subtree: true });
    const cancel = enqueueBanner(holder, adKey, POPUP_SIZE.width, POPUP_SIZE.height, (found) => {
      // Never trap a visitor behind an empty popup when the ad cannot load
      // (for example when an ad blocker stops the script).
      if (active && !found) onClose();
    });
    return () => {
      active = false;
      frameObserver.disconnect();
      cancel();
      cleanupBanner(holder);
    };
  }, [adKey, onClose]);

  return createPortal(
    <div
      className="ad-popup-backdrop"
      ref={backdropRef}
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        className="ad-popup"
        role="dialog"
        aria-modal="true"
        aria-label="Advertisement"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="ad-popup-head">
          <span className="ad-label">Advertisement</span>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close ad"
            ref={closeRef}
          >
            <IconClose size={18} />
          </button>
        </div>
        <div className="ad-popup-body">
          <div className="ad-popup-loading" aria-hidden="true" hidden={adFrameReady}>
            <span className="ad-popup-shimmer" />
            <span>Loading sponsored offer&hellip;</span>
          </div>
          <div
            ref={holderRef}
            className="ad-banner-holder"
            style={{ width: POPUP_SIZE.width, height: POPUP_SIZE.height, maxWidth: '100%' }}
            aria-hidden="true"
          />
        </div>
        <button type="button" className="ad-popup-continue" onClick={onClose}>
          Continue to page <span aria-hidden="true">&rarr;</span>
        </button>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Watches navigation and tab visibility and opens the repeat ad popup.
 * Mount once inside the router.
 */
export function AdPopupGate() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);

  const openPopup = useCallback(() => {
    if (openRef.current) return;
    openRef.current = true;
    setOpen(true);
  }, []);

  const closePopup = useCallback(() => {
    openRef.current = false;
    setOpen(false);
  }, []);

  // 1. First visit.
  useEffect(() => {
    if (!SETTINGS.showOnFirstLoad) return undefined;
    const id = window.setTimeout(openPopup, SETTINGS.firstLoadDelayMs);
    return () => window.clearTimeout(id);
  }, [openPopup]);

  // 2. Every page change (links, cards and browser back/forward).
  const pathRef = useRef(location.pathname);
  useEffect(() => {
    if (pathRef.current === location.pathname) return;
    pathRef.current = location.pathname;
    if (SETTINGS.showOnNavigate) openPopup();
  }, [location.pathname, openPopup]);

  // 3. Same-page loop: once the popup is closed, bring it back after the
  // repeat interval while the visitor is still on the page and the tab is
  // visible. Every re-open loads the real 300x250 unit again.
  useEffect(() => {
    if (!SETTINGS.repeatOnSamePage || open) return undefined;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') openPopup();
    }, SETTINGS.repeatIntervalMs);
    return () => window.clearInterval(id);
  }, [open, openPopup]);

  // 4. Returning to this tab after being away (for example after closing the
  // popunder tab or switching back from another app).
  useEffect(() => {
    if (!SETTINGS.showOnReturnToTab) return undefined;
    let hiddenSince = 0;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenSince = Date.now();
        return;
      }
      if (hiddenSince && Date.now() - hiddenSince >= SETTINGS.minTimeAwayMs) openPopup();
      hiddenSince = 0;
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [openPopup]);

  if (!open) return null;
  return <AdPopupDialog onClose={closePopup} />;
}
