import { Link } from 'react-router-dom';
import { IconArrowRight, IconFilm } from '../components/Icons.jsx';
import PageAds from '../components/PageAds.jsx';
import { useDocumentTitle } from '../lib/hooks.js';

export default function NotFound() {
  useDocumentTitle('Page not found');

  return (
    <div className="page-shell">
      <div className="container not-found">
        <div className="not-found-art" aria-hidden="true">
          <span>4</span>
          <span className="not-found-reel">
            <IconFilm size={58} />
          </span>
          <span>4</span>
        </div>
        <span className="eyebrow">Scene missing</span>
        <h1>
          This scene isn&apos;t in <span className="grad-text">the reel.</span>
        </h1>
        <p>
          The page you&apos;re looking for was moved, removed, or never made it past the cutting room floor.
        </p>
        <div className="center-actions">
          <Link to="/" className="btn btn-primary">
            Back to home
            <IconArrowRight size={17} />
          </Link>
          <Link to="/schedule" className="btn btn-ghost">
            Open the schedule
          </Link>
        </div>
        <PageAds />
      </div>
    </div>
  );
}
