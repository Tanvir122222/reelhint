import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useEscape, useScrollLock } from '../lib/hooks.js';
import { IconClose } from './Icons.jsx';

export default function TrailerModal({ trailer, onClose }) {
  const closeRef = useRef(null);
  const open = Boolean(trailer?.id);

  useEscape(open, onClose);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    return undefined;
  }, [open]);

  if (!open) return null;

  const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailer.id)}?autoplay=1&rel=0`;

  return createPortal(
    <div className="modal-backdrop" onMouseDown={onClose} role="presentation">
      <div
        className="trailer-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Trailer player"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="trailer-modal-head">
          <span>Official trailer</span>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close trailer"
            ref={closeRef}
          >
            <IconClose size={20} />
          </button>
        </div>
        <div className="trailer-frame-wrap">
          <iframe
            className="trailer-frame"
            src={src}
            title="Official trailer"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
