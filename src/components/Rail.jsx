import { useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { IconArrowRight, IconChevronLeft, IconChevronRight } from './Icons.jsx';

export default function Rail({
  eyebrow,
  title,
  description,
  viewAll,
  viewAllLabel = 'View all',
  children,
  className = '',
}) {
  const headingId = useId();
  const trackRef = useRef(null);

  const scrollByPage = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const amount = Math.max(300, track.clientWidth * 0.72);
    track.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  return (
    <section className={`rail-section ${className}`.trim()} aria-labelledby={headingId}>
      <div className="section-head">
        <div className="section-head-copy">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2 id={headingId}>{title}</h2>
          {description && <p className="section-desc">{description}</p>}
        </div>
        <div className="section-head-actions">
          {viewAll && (
            <Link to={viewAll} className="text-link">
              {viewAllLabel}
              <IconArrowRight size={16} />
            </Link>
          )}
          <div className="rail-arrows">
            <button
              type="button"
              className="icon-btn rail-arrow"
              onClick={() => scrollByPage(-1)}
              aria-label={`Scroll ${title} left`}
            >
              <IconChevronLeft size={19} />
            </button>
            <button
              type="button"
              className="icon-btn rail-arrow"
              onClick={() => scrollByPage(1)}
              aria-label={`Scroll ${title} right`}
            >
              <IconChevronRight size={19} />
            </button>
          </div>
        </div>
      </div>
      <div className="rail-track" ref={trackRef}>
        {children}
      </div>
    </section>
  );
}
