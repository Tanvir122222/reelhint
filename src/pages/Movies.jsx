import { Fragment, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot.jsx';
import { MovieCard } from '../components/MediaCard.jsx';
import { EmptyState, ErrorState, GridSkeleton, Note } from '../components/States.jsx';
import { IconCalendar, IconGlobe } from '../components/Icons.jsx';
import { useRegion } from '../context/RegionContext.jsx';
import {
  getMovieGenres,
  getNowPlayingMovies,
  getPopularMovies,
  getTrendingMovies,
  getUpcomingMovies,
} from '../lib/api.js';
import { daysUntil } from '../lib/format.js';
import { useAsync, useDocumentTitle } from '../lib/hooks.js';

const TABS = [
  {
    id: 'theatres',
    label: 'In theatres',
    load: (region) => getNowPlayingMovies(region),
    badge: { text: 'In theatres', tone: 'live' },
    showDate: false,
  },
  {
    id: 'upcoming',
    label: 'Coming soon',
    load: (region) =>
      getUpcomingMovies(region).then((movies) =>
        [...movies]
          .filter((movie) => movie.release_date && daysUntil(movie.release_date) >= 0)
          .sort((a, b) => new Date(a.release_date) - new Date(b.release_date)),
      ),
    badge: null,
    showDate: true,
  },
  {
    id: 'trending',
    label: 'Trending',
    load: () => getTrendingMovies('week'),
    badge: null,
    showDate: false,
  },
  {
    id: 'popular',
    label: 'Popular',
    load: (region) => getPopularMovies(region),
    badge: null,
    showDate: false,
  },
];

export default function Movies() {
  useDocumentTitle('Movies');
  const { region, regionInfo } = useRegion();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedGenre, setSelectedGenre] = useState(null);

  const requestedTab = searchParams.get('tab');
  const activeTab = TABS.find((tab) => tab.id === requestedTab) || TABS[0];

  const genresQuery = useAsync(() => getMovieGenres(), []);

  const moviesQuery = useAsync(async () => {
    const results = await activeTab.load(region);
    return results || [];
  }, [activeTab.id, region]);

  const genreNameById = useMemo(() => {
    const map = new Map();
    for (const genre of genresQuery.data || []) map.set(genre.id, genre.name);
    return map;
  }, [genresQuery.data]);

  const visibleMovies = useMemo(() => {
    const list = moviesQuery.data || [];
    if (!selectedGenre) return list;
    return list.filter((movie) => movie.genre_ids?.includes(selectedGenre));
  }, [moviesQuery.data, selectedGenre]);

  const changeTab = (tabId) => {
    setSelectedGenre(null);
    const next = new URLSearchParams(searchParams);
    if (tabId === TABS[0].id) next.delete('tab');
    else next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

  const genres = genresQuery.data || [];
  const resultLabel = moviesQuery.loading
    ? 'Loading titles…'
    : `${visibleMovies.length} ${visibleMovies.length === 1 ? 'title' : 'titles'}`;

  return (
    <div className="page-shell">
      <div className="container">
        <header className="page-header">
          <div>
            <span className="eyebrow">
              <IconCalendar size={15} /> Movies
            </span>
            <h1>
              What&apos;s playing. <span className="grad-text">What&apos;s next.</span>
            </h1>
            <p>
              Real theatrical release info from TMDB, tailored to your region. Pick a tab, filter by genre, and
              dive into release dates, trailers, and official streaming options.
            </p>
          </div>
          <div className="region-chip" title="Change this from the region picker in the header">
            <IconGlobe size={16} />
            <span>
              {regionInfo.flag} {regionInfo.name}
            </span>
          </div>
        </header>

        <div className="browse-toolbar">
          <div className="tabs" role="tablist" aria-label="Movie lists">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`movies-tab-${tab.id}`}
                aria-selected={activeTab.id === tab.id}
                aria-controls="movies-panel"
                className={`tab-btn${activeTab.id === tab.id ? ' is-active' : ''}`}
                onClick={() => changeTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="result-count" aria-live="polite">
            {resultLabel}
          </span>
        </div>

        <div className="chip-row" role="group" aria-label="Filter movies by genre">
          <button
            type="button"
            className={`filter-chip${selectedGenre === null ? ' is-active' : ''}`}
            onClick={() => setSelectedGenre(null)}
            aria-pressed={selectedGenre === null}
          >
            All genres
          </button>
          {genresQuery.loading &&
            Array.from({ length: 8 }, (_, index) => (
              <span className="skeleton skeleton-chip" key={index} aria-hidden="true" />
            ))}
          {genres.map((genre) => (
            <button
              key={genre.id}
              type="button"
              className={`filter-chip${selectedGenre === genre.id ? ' is-active' : ''}`}
              onClick={() => setSelectedGenre(genre.id)}
              aria-pressed={selectedGenre === genre.id}
            >
              {genre.name}
            </button>
          ))}
        </div>

        <section
          id="movies-panel"
          role="tabpanel"
          aria-labelledby={`movies-tab-${activeTab.id}`}
          className="browse-panel"
        >
          {moviesQuery.loading ? (
            <GridSkeleton count={12} />
          ) : moviesQuery.error ? (
            <ErrorState message={moviesQuery.error.message} onRetry={moviesQuery.reload} />
          ) : visibleMovies.length ? (
            <>
              <div className="card-grid">
                {visibleMovies.map((movie, index) => (
                  <Fragment key={movie.id}>
                    <MovieCard movie={movie} badge={activeTab.badge} showDate={activeTab.showDate} />
                    {index === 7 && (
                      <div className="ad-grid-row">
                        <AdSlot type="responsive" className="page-ad" />
                      </div>
                    )}
                    {index === 15 && (
                      <div className="ad-grid-row">
                        <AdSlot type="banner" className="page-ad" />
                      </div>
                    )}
                  </Fragment>
                ))}
                {visibleMovies.length <= 7 && (
                  <div className="ad-grid-row">
                    <AdSlot type="responsive" className="page-ad" />
                  </div>
                )}
                {visibleMovies.length <= 15 && (
                  <div className="ad-grid-row">
                    <AdSlot type="banner" className="page-ad" />
                  </div>
                )}
              </div>
              <Note>
                {activeTab.id === 'upcoming'
                  ? `Release dates shown are for ${regionInfo.name} and reflect theatrical schedules at a regional level — exact showtimes vary by cinema.`
                  : activeTab.id === 'theatres'
                    ? `Now-playing lists come from TMDB for ${regionInfo.name}. Availability changes throughout the week.`
                    : `Switch regions in the header to change the movie release calendar. Trending is worldwide; popular titles are region-aware.`}
              </Note>
            </>
          ) : (
            <EmptyState
              title="No movies match those filters"
              message={
                selectedGenre
                  ? `There are no ${genreNameById.get(selectedGenre) || 'selected-genre'} titles in “${activeTab.label}” for ${regionInfo.name} right now. Try another genre or tab.`
                  : `TMDB returned no titles for “${activeTab.label}” in ${regionInfo.name}. Try another region or tab.`
              }
            >
              {selectedGenre && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedGenre(null)}>
                  Clear genre filter
                </button>
              )}
            </EmptyState>
          )}
        </section>

        {!moviesQuery.loading && !moviesQuery.error && !visibleMovies.length && (
          <>
            <AdSlot type="responsive" className="page-ad" />
            <AdSlot type="banner" className="page-ad" />
          </>
        )}

        <AdSlot type="native" className="page-ad" />
        <AdSlot type="direct" className="page-ad" />
      </div>
    </div>
  );
}
