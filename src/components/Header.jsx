import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useRegion } from '../context/RegionContext.jsx';
import { REGIONS } from '../lib/regions.js';
import { useEscape, useScrollLock } from '../lib/hooks.js';
import { IconClose, IconGlobe, IconMenu, IconSearch, LogoMark } from './Icons.jsx';

const NAV_ITEMS = [
  { to: '/movies', label: 'Movies' },
  { to: '/anime', label: 'Anime' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/about', label: 'About' },
];

function RegionSelect({ id }) {
  const { region, setRegion } = useRegion();
  return (
    <div className="region-picker">
      <IconGlobe size={17} />
      <label className="sr-only" htmlFor={id}>
        Movie region
      </label>
      <select id={id} value={region} onChange={(event) => setRegion(event.target.value)}>
        {REGIONS.map((item) => (
          <option key={item.code} value={item.code}>
            {item.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEscape(menuOpen, () => setMenuOpen(false));
  useScrollLock(menuOpen);

  useEffect(() => {
    setMenuOpen(false);
    if (location.pathname === '/search') {
      const params = new URLSearchParams(location.search);
      setQuery(params.get('q') || '');
    } else {
      setQuery('');
    }
  }, [location.pathname, location.search]);

  const submitSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="ReelHint home">
          <LogoMark size={36} />
          <span className="brand-name">
            Reel<span>Hint</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <form className="header-search" role="search" onSubmit={submitSearch}>
            <IconSearch size={17} />
            <label className="sr-only" htmlFor="header-search-input">
              Search movies and anime
            </label>
            <input
              id="header-search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search movies, anime…"
              autoComplete="off"
              enterKeyHint="search"
            />
          </form>

          <Link to="/search" className="icon-btn header-search-link" aria-label="Search">
            <IconSearch size={19} />
          </Link>

          <div className="header-region">
            <RegionSelect id="region-select-desktop" />
          </div>

          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <IconClose size={22} /> : <IconMenu size={22} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu" id="mobile-menu">
          <div className="container">
            <form className="mobile-search" role="search" onSubmit={submitSearch}>
              <IconSearch size={18} />
              <label className="sr-only" htmlFor="mobile-search-input">
                Search movies and anime
              </label>
              <input
                id="mobile-search-input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search movies, anime…"
                autoComplete="off"
                enterKeyHint="search"
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Search
              </button>
            </form>

            <nav className="mobile-nav" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `mobile-nav-link${isActive ? ' is-active' : ''}`}
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/search"
                className={({ isActive }) => `mobile-nav-link${isActive ? ' is-active' : ''}`}
              >
                Search
              </NavLink>
            </nav>

            <div className="mobile-region">
              <RegionSelect id="region-select-mobile" />
              <p className="mobile-region-note">
                Your region sets which movie release dates and streaming listings you see.
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
