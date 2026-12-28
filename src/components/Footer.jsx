import { Link } from 'react-router-dom';
import { LogoMark } from './Icons.jsx';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand" aria-label="ReelHint home">
              <LogoMark size={36} />
              <span className="brand-name">
                Reel<span>Hint</span>
              </span>
            </Link>
            <p>Know what to watch before you press play. Real release dates and air times, in your local timezone.</p>
            <div className="footer-status">
              <span className="status-dot" aria-hidden="true" />
              Movie data by TMDB · Anime data by AniList
            </div>
          </div>

          <div className="footer-col">
            <h3>Explore</h3>
            <Link to="/movies">Movies</Link>
            <Link to="/anime">Anime</Link>
            <Link to="/schedule">Release &amp; airing schedule</Link>
            <Link to="/search">Search</Link>
          </div>

          <div className="footer-col">
            <h3>ReelHint</h3>
            <Link to="/about">About &amp; data sources</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="footer-col">
            <h3>Legal</h3>
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/terms">Terms of use</Link>
            <a href="/ads.txt" target="_blank" rel="noreferrer">
              ads.txt
            </a>
          </div>
        </div>

        <div className="footer-disclaimer">
          <p>
            This product uses the TMDB API but is not endorsed or certified by TMDB. Movie images and streaming
            availability data are provided by TMDB and JustWatch. Anime data is provided by AniList. ReelHint is
            an independent guide and is not affiliated with IMDb, Rotten Tomatoes, Metacritic, TMDB, or AniList.
          </p>
          <p>
            Release dates and air times come from third-party databases and can change without notice. Theatrical
            dates are region-level — check your local cinema for exact showtimes.
          </p>
        </div>

        <div className="footer-bottom">
          <span>© {year} ReelHint. All rights reserved.</span>
          <span>Made for people who hate missing the premiere.</span>
        </div>
      </div>
    </footer>
  );
}
