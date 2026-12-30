import { Fragment, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot.jsx';
import { AnimeCard } from '../components/MediaCard.jsx';
import { EmptyState, ErrorState, GridSkeleton, Note } from '../components/States.jsx';
import { IconClock, IconSparkles } from '../components/Icons.jsx';
import {
  getAiringAnime,
  getPopularAnime,
  getTrendingAnime,
  getUpcomingAnime,
} from '../lib/api.js';
import { currentAnimeSeason, seasonLabel, timeZoneLabel } from '../lib/format.js';
import { useAsync, useDocumentTitle } from '../lib/hooks.js';

const TABS = [
  { id: 'airing', label: 'Airing now', load: getAiringAnime },
  { id: 'trending', label: 'Trending', load: getTrendingAnime },
  { id: 'popular', label: 'All-time popular', load: getPopularAnime },
  { id: 'upcoming', label: 'Upcoming', load: getUpcomingAnime },
];

const ANIME_GENRES = [
  'Action',
  'Adventure',
  'Comedy',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Slice of Life',
  'Sports',
  'Supernatural',
  'Suspense',
];

export default function Anime() {
  useDocumentTitle('Anime airing schedule & releases');
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedGenre, setSelectedGenre] = useState(null);

  const requestedTab = searchParams.get('tab');
  const activeTab = TABS.find((tab) => tab.id === requestedTab) || TABS[0];

  const animeQuery = useAsync(async () => {
    const results = await activeTab.load();
    return results || [];
  }, [activeTab.id]);

  const visibleAnime = useMemo(() => {
    const list = animeQuery.data || [];
    if (!selectedGenre) return list;
    return list.filter((anime) => anime.genres?.includes(selectedGenre));
  }, [animeQuery.data, selectedGenre]);

  const changeTab = (tabId) => {
    setSelectedGenre(null);
    const next = new URLSearchParams(searchParams);
    if (tabId === TABS[0].id) next.delete('tab');
    else next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

  const resultLabel = animeQuery.loading
    ? 'Loading titles…'
    : `${visibleAnime.length} ${visibleAnime.length === 1 ? 'title' : 'titles'}`;

  return (
    <div className="page-shell">
      <div className="container">
        <header className="page-header">
          <div>
            <span className="eyebrow">
              <IconSparkles size={15} /> Anime
            </span>
            <h1>
              Every episode, <span className="grad-text">right on time.</span>
            </h1>
            <p>
              Live airing schedules and new season line-ups from AniList. Every air time is converted to your
              local timezone, so you never have to do timezone math again.
            </p>
          </div>
          <div className="region-chip" title="All anime air times are shown in your device's timezone">
            <IconClock size={16} />
            <span>Times in {timeZoneLabel()}</span>
          </div>
        </header>

        <div className="browse-toolbar">
          <div className="tabs" role="tablist" aria-label="Anime lists">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`anime-tab-${tab.id}`}
                aria-selected={activeTab.id === tab.id}
                aria-controls="anime-panel"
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

        <div className="chip-row" role="group" aria-label="Filter anime by genre">
          <button
            type="button"
            className={`filter-chip${selectedGenre === null ? ' is-active' : ''}`}
            onClick={() => setSelectedGenre(null)}
            aria-pressed={selectedGenre === null}
          >
            All genres
          </button>
          {ANIME_GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              className={`filter-chip${selectedGenre === genre ? ' is-active' : ''}`}
              onClick={() => setSelectedGenre(genre)}
              aria-pressed={selectedGenre === genre}
            >
              {genre}
            </button>
          ))}
        </div>

        <section
          id="anime-panel"
          role="tabpanel"
          aria-labelledby={`anime-tab-${activeTab.id}`}
          className="browse-panel"
        >
          {animeQuery.loading ? (
            <GridSkeleton count={12} />
          ) : animeQuery.error ? (
            <ErrorState message={animeQuery.error.message} onRetry={animeQuery.reload} />
          ) : visibleAnime.length ? (
            <>
              <div className="card-grid">
                {visibleAnime.map((anime, index) => (
                  <Fragment key={anime.id}>
                    <AnimeCard anime={anime} />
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
                {visibleAnime.length <= 7 && (
                  <div className="ad-grid-row">
                    <AdSlot type="responsive" className="page-ad" />
                  </div>
                )}
                {visibleAnime.length <= 15 && (
                  <div className="ad-grid-row">
                    <AdSlot type="banner" className="page-ad" />
                  </div>
                )}
              </div>
              <Note>
                {activeTab.id === 'upcoming'
                  ? `Upcoming anime are sorted by popularity. Release windows can shift — open a title for its listed start date and official links.`
                  : activeTab.id === 'airing'
                    ? `Currently airing titles from ${seasonLabel(currentAnimeSeason().season, currentAnimeSeason().year)} and beyond. New episodes appear as soon as AniList publishes their air times.`
                    : `Anime data comes live from AniList. Open any title for its episode schedule and official streaming links.`}
              </Note>
            </>
          ) : (
            <EmptyState
              title="No anime match those filters"
              message={
                selectedGenre
                  ? `There are no ${selectedGenre} titles in “${activeTab.label}” right now. Try another genre or tab.`
                  : `AniList returned no titles for “${activeTab.label}”. Try another tab in a moment.`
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

        {!animeQuery.loading && !animeQuery.error && !visibleAnime.length && (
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
