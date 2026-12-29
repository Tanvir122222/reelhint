import { IconFilm, IconInfo } from './Icons.jsx';

export function ErrorState({ title, message, onRetry, compact = false }) {
  return (
    <div className={`error-state${compact ? ' is-compact' : ''}`} role="alert">
      <div className="error-mark" aria-hidden="true">
        !
      </div>
      <div className="error-copy">
        <strong>{title || 'We couldn\u2019t load this real-time data'}</strong>
        <p>{message || 'Something went wrong while contacting the data source.'}</p>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, message, children }) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        <IconFilm size={26} />
      </div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {children}
    </div>
  );
}

export function Note({ children }) {
  return (
    <p className="note-line">
      <IconInfo size={16} />
      <span>{children}</span>
    </p>
  );
}

export function RailSkeleton({ count = 6, variant = 'poster' }) {
  return (
    <div className={`rail-track skeleton-track is-${variant}`} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className={`skeleton-card is-${variant}`} key={index}>
          <div className="skeleton skeleton-art" />
          <div className="skeleton skeleton-line w-80" />
          <div className="skeleton skeleton-line w-50" />
        </div>
      ))}
    </div>
  );
}

export function GridSkeleton({ count = 12 }) {
  return (
    <div className="card-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton skeleton-art" />
          <div className="skeleton skeleton-line w-80" />
          <div className="skeleton skeleton-line w-50" />
        </div>
      ))}
    </div>
  );
}

export function PageLoader({ label = 'Loading live data…' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ScheduleSkeleton({ rows = 6 }) {
  return (
    <div className="schedule-list" aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <div className="schedule-row-skeleton" key={index}>
          <div className="skeleton skeleton-time" />
          <div className="skeleton skeleton-thumb" />
          <div className="schedule-row-skeleton-copy">
            <div className="skeleton skeleton-line w-60" />
            <div className="skeleton skeleton-line w-30" />
          </div>
        </div>
      ))}
    </div>
  );
}
