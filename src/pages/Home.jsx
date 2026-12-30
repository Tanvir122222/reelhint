import { Link } from 'react-router-dom';
import AdSlot from '../components/AdSlot.jsx';
import { AnimeCard, MovieCard } from '../components/MediaCard.jsx';
import { EpisodeCard } from '../components/Episode.jsx';
import Hero from '../components/Hero.jsx';
import Rail from '../components/Rail.jsx';
import { EmptyState, ErrorState, RailSkeleton } from '../components/States.jsx';
import {
  IconArrowRight,
  IconCalendar,
  IconClock,
  IconGlobe,
  IconSparkles,
} from '../components/Icons.jsx';
import { useRegion } from '../context/RegionContext.jsx';
import {
  getNowPlayingMovies,
  getNextEpisodes,
  getSeasonAnime,
  getTrendingAnime,
  getTrendingMovies,
  getUpcomingMovies,
} from '../lib/api.js';
import {
  currentAnimeSeason,
  daysUntil,
  seasonLabel,
  timeZoneLabel,
} from '../lib/format.js';
import { useAsync, useDocumentTitle, useNow } from '../lib/hooks.js';

function LiveBar() {
  const { regionInfo } = useRegion();
  const now = useNow(30000);
  const localTime = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(
    new Date(now),
  );

  return (
    <div className="live-bar" aria-label="Live data status">
      <div className="container live-bar-inner">
        <span className="live-bar-item">
          <span className="status-dot" aria-hidden="true" />
          Live data
        </span>
        <span className="live-bar-item">
          <IconGlobe size={15} />
          Movie dates for {regionInfo.flag} {regionInfo.name}
        </span>
        <span className="live-bar-item">
          <IconClock size={15} />
          {localTime} · {timeZoneLabel()}
        </span>
        <span className="live-bar-item live-bar-muted">No fake data — ever</span>
      </div>
    </div>
  );
}

function AiringNextRail({ query }) {
  const now = useNow(1000);
  const slots = query.data ? query.data.slice(0, 10) : [];

  return (
    <Rail
      eyebrow="Live airing schedule"
      title="Airing next"
      description="Upcoming anime episodes converted to your local timezone. Countdowns tick in real time."
      viewAll="/schedule"
      viewAllLabel="Full schedule"
    >
      {query.loading && !query.data ? (
        <RailSkeleton count={4} variant="episode" />
      ) : query.error ? (
        <div className="rail-error">
          <ErrorState message={query.error.message} onRetry={query.reload} compact />
        </div>
      ) : slots.length ? (
        slots.map((slot) => <EpisodeCard key={slot.id} slot={slot} now={now} />)
      ) : (
        <div className="rail-empty">
          <EmptyState
            title="Nothing airing in the next 48 hours"
            message="Check the seven-day schedule for what's coming later this week."
          />
        </div>
      )}
    </Rail>
  );
}

export default function Home() {
  useDocumentTitle('Movie releases & anime airing schedule');
  const { region, regionInfo } = useRegion();
  const season = currentAnimeSeason();

  const trendingMovies = useAsync(() => getTrendingMovies('week'), []);
  const nextEpisodes = useAsync(() => getNextEpisodes(48), [], {
    autoRefreshMs: 5 * 60 * 1000,
    keepPreviousData: true,
  });
  const nowPlaying = useAsync(() => getNowPlayingMovies(region), [region]);
  const upcoming = useAsync(
    () =>
      getUpcomingMovies(region).then((movies) =>
        [...movies]
          .filter((movie) => movie.release_date && daysUntil(movie.release_date) >= 0)
          .sort((a, b) => new Date(a.release_date) - new Date(b.release_date)),
      ),
    [region],
  );
  const trendingAnime = useAsync(() => getTrendingAnime(), []);
  const seasonAnime = useAsync(() => getSeasonAnime(season.season, season.year), [season.season, season.year]);

  const heroMovie = trendingMovies.data?.[0] || null;
  const nextEpisode = nextEpisodes.data?.[0] || null;

  return (
    <>
      <Hero
        movie={heroMovie}
        nextEpisode={nextEpisode}
        movieLoading={trendingMovies.loading}
        episodeLoading={nextEpisodes.loading}
        movieError={trendingMovies.error?.message}
        episodeError={nextEpisodes.error?.message}
      />
      <LiveBar />

      <div className="container home-sections">
        <Rail
          eyebrow="On the big screen"
          title={`In theatres now in ${regionInfo.name}`}
          description="What's currently playing, pulled live from TMDB for your selected region."
          viewAll="/movies"
          viewAllLabel="Browse movies"
        >
          {nowPlaying.loading ? (
            <RailSkeleton count={6} />
          ) : nowPlaying.error ? (
            <div className="rail-error">
              <ErrorState message={nowPlaying.error.message} onRetry={nowPlaying.reload} compact />
            </div>
          ) : nowPlaying.data?.length ? (
            nowPlaying.data
              .slice(0, 16)
              .map((movie) => (
                <MovieCard key={movie.id} movie={movie} badge={{ text: 'In theatres', tone: 'live' }} />
              ))
          ) : (
            <div className="rail-empty">
              <EmptyState
                title="No now-playing titles found"
                message={`TMDB has no in-theatre listings for ${regionInfo.name} right now. Try another region from the header.`}
              />
            </div>
          )}
        </Rail>

        <AdSlot type="responsive" className="home-ad" />

        <AiringNextRail query={nextEpisodes} />

        <AdSlot type="banner" className="home-ad" />

        <Rail
          eyebrow="Mark your calendar"
          title="Coming soon to theatres"
          description={`Upcoming movie releases for ${regionInfo.name}, sorted by the nearest date.`}
          viewAll="/schedule"
          viewAllLabel="Release calendar"
        >
          {upcoming.loading ? (
            <RailSkeleton count={6} />
          ) : upcoming.error ? (
            <div className="rail-error">
              <ErrorState message={upcoming.error.message} onRetry={upcoming.reload} compact />
            </div>
          ) : upcoming.data?.length ? (
            upcoming.data.slice(0, 16).map((movie) => <MovieCard key={movie.id} movie={movie} showDate />)
          ) : (
            <div className="rail-empty">
              <EmptyState
                title="No upcoming titles listed yet"
                message="Try a different region, or check the full release calendar later."
              />
            </div>
          )}
        </Rail>

        <AdSlot type="native" className="home-ad" />

        <Rail
          eyebrow="Fan favourites"
          title="Trending anime right now"
          description="What the AniList community is watching most this week."
          viewAll="/anime"
          viewAllLabel="Explore anime"
        >
          {trendingAnime.loading ? (
            <RailSkeleton count={6} />
          ) : trendingAnime.error ? (
            <div className="rail-error">
              <ErrorState message={trendingAnime.error.message} onRetry={trendingAnime.reload} compact />
            </div>
          ) : (
            trendingAnime.data.map((anime) => <AnimeCard key={anime.id} anime={anime} />)
          )}
        </Rail>

        <Rail
          eyebrow={`${seasonLabel(season.season, season.year)} season`}
          title="New this season"
          description="Currently airing and freshly released anime from this season, ranked by popularity."
          viewAll="/anime"
          viewAllLabel="See airing anime"
        >
          {seasonAnime.loading ? (
            <RailSkeleton count={6} />
          ) : seasonAnime.error ? (
            <div className="rail-error">
              <ErrorState message={seasonAnime.error.message} onRetry={seasonAnime.reload} compact />
            </div>
          ) : seasonAnime.data?.length ? (
            seasonAnime.data
              .slice(0, 16)
              .map((anime) => <AnimeCard key={anime.id} anime={anime} />)
          ) : (
            <div className="rail-empty">
              <EmptyState
                title="No titles listed for this season yet"
                message="Check back as the season's lineup is announced."
              />
            </div>
          )}
        </Rail>

        <AdSlot type="direct" className="home-ad" />

        <section className="roadmap-banner" aria-labelledby="roadmap-title">
          <div className="roadmap-copy">
            <span className="eyebrow">
              <IconSparkles size={15} /> Next up on ReelHint
            </span>
            <h2 id="roadmap-title">
              IMDb, Rotten Tomatoes &amp; Metacritic scores are <span className="grad-text">coming soon.</span>
            </h2>
            <p>
              We&apos;re wiring up live ratings from OMDb so every score is a real published number — never an
              estimate. Until then, ReelHint sticks to what it can verify: release dates, air times, and where
              to watch.
            </p>
          </div>
          <div className="roadmap-actions">
            <Link to="/schedule" className="btn btn-primary">
              <IconCalendar size={18} />
              Explore the schedule
            </Link>
            <Link to="/about" className="btn btn-ghost">
              How ReelHint works
              <IconArrowRight size={17} />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
