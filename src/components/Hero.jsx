import { Link } from 'react-router-dom';
import { useNow } from '../lib/hooks.js';
import {
  animeTitle,
  detailedCountdown,
  formatDate,
  formatDateTime,
  movieTitle,
  releaseCountdown,
  timeZoneLabel,
  tmdbImage,
} from '../lib/format.js';
import { IconArrowRight, IconCalendar, IconClock, IconInfo } from './Icons.jsx';

function NextEpisodeFeature({ slot, now }) {
  const { media, episode, airingAt } = slot;
  const cover = media.coverImage?.large || media.coverImage?.extraLarge;
  const ended = airingAt * 1000 <= now;

  return (
    <div className="next-ep-card">
      <div className="next-ep-top">
        <span className="live-pill">
          <span className="pulse-dot" aria-hidden="true" />
          Next episode
        </span>
        <span className="next-ep-zone">{timeZoneLabel()}</span>
      </div>

      <div className="next-ep-main">
        {cover ? (
          <img className="next-ep-cover" src={cover} alt="" loading="lazy" decoding="async" />
        ) : (
          <div className="next-ep-cover poster-fallback" aria-hidden="true">ア</div>
        )}
        <div className="next-ep-copy">
          <h2>{animeTitle(media)}</h2>
          <p className="next-ep-label">Episode {episode}</p>
          <p className="next-ep-when">{formatDateTime(airingAt)}</p>
        </div>
      </div>

      <div className="next-ep-countdown">
        <span>{ended ? 'Status' : 'Airs in'}</span>
        <strong>{ended ? 'Airing now' : detailedCountdown(airingAt * 1000, now)}</strong>
      </div>

      <div className="next-ep-footer">
        <Link to={`/anime/${media.id}`} className="next-ep-link">
          View anime
          <IconArrowRight size={16} />
        </Link>
        <Link to="/schedule" className="next-ep-secondary">
          Full schedule
        </Link>
      </div>
    </div>
  );
}

function HeroSideFallback({ loading, error }) {
  return (
    <div className="next-ep-card is-fallback">
      <div className="next-ep-top">
        <span className="live-pill">
          <span className="pulse-dot" aria-hidden="true" />
          Live schedule
        </span>
      </div>
      {loading ? (
        <div className="hero-side-skeleton" aria-hidden="true">
          <div className="skeleton skeleton-cover" />
          <div className="hero-side-skeleton-lines">
            <div className="skeleton skeleton-line w-80" />
            <div className="skeleton skeleton-line w-60" />
            <div className="skeleton skeleton-line w-40" />
          </div>
        </div>
      ) : (
        <div className="hero-side-empty">
          <IconInfo size={22} />
          <h2>{error ? 'Anime schedule is taking a breather' : 'No episodes in the next 48 hours'}</h2>
          <p>
            {error
              ? 'We only show real data, so nothing is filled in when the anime service is unavailable. Try again from the schedule page.'
              : 'Open the full seven-day schedule to see what is airing later this week.'}
          </p>
          <Link to="/schedule" className="text-link">
            Open full schedule
            <IconArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Hero({
  movie,
  nextEpisode,
  movieLoading,
  episodeLoading,
  movieError,
  episodeError,
}) {
  const now = useNow(1000);
  const backdrop = movie ? tmdbImage(movie.backdrop_path, 'w1280') || tmdbImage(movie.poster_path, 'w780') : null;
  const countdown = movie ? releaseCountdown(movie.release_date) : null;

  return (
    <section className="hero" aria-labelledby="hero-title">
      {backdrop && (
        <div className="hero-backdrop" style={{ backgroundImage: `url(${backdrop})` }} aria-hidden="true" />
      )}
      <div className="hero-glow" aria-hidden="true" />

      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow hero-eyebrow">
            <span className="pulse-dot" aria-hidden="true" />
            {movieLoading ? 'Syncing live picks' : movie ? 'Trending movie this week' : 'Real release data, zero guesswork'}
          </span>

          {movieLoading ? (
            <div className="hero-skeleton" aria-hidden="true">
              <div className="skeleton skeleton-hero-title" />
              <div className="skeleton skeleton-hero-title short" />
              <div className="skeleton skeleton-line w-80" />
              <div className="skeleton skeleton-line w-90" />
              <div className="skeleton skeleton-line w-60" />
            </div>
          ) : movie ? (
            <>
              <h1 id="hero-title">{movieTitle(movie)}</h1>
              <div className="hero-meta">
                <span>{formatDate(movie.release_date)}</span>
                <span className="meta-dot" aria-hidden="true" />
                <span className={`hero-release tone-${countdown.tone}`}>{countdown.label}</span>
              </div>
              <p className="hero-overview">
                {movie.overview || 'No overview has been published for this title yet.'}
              </p>
              <div className="hero-actions">
                <Link to={`/movie/${movie.id}`} className="btn btn-primary">
                  Explore movie
                  <IconArrowRight size={18} />
                </Link>
                <Link to="/schedule" className="btn btn-ghost">
                  <IconCalendar size={18} />
                  Release schedule
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 id="hero-title">
                Know what to watch <span className="grad-text">next.</span>
              </h1>
              <p className="hero-overview">
                Real movie release dates and anime air times, synced to your local clock — no fake filler, no
                manual updates.
              </p>
              {movieError && (
                <p className="hero-inline-error">
                  <IconInfo size={16} /> Movie data is unavailable right now: {movieError}
                </p>
              )}
              <div className="hero-actions">
                <Link to="/schedule" className="btn btn-primary">
                  Open the schedule
                  <IconArrowRight size={18} />
                </Link>
                <Link to="/movies" className="btn btn-ghost">
                  Browse movies
                </Link>
              </div>
            </>
          )}
        </div>

        <aside className="hero-side" aria-label="Next anime episode">
          {nextEpisode ? (
            <NextEpisodeFeature slot={nextEpisode} now={now} />
          ) : (
            <HeroSideFallback loading={episodeLoading} error={episodeError} />
          )}
        </aside>
      </div>

      <div className="container hero-trust">
        <div className="trust-item">
          <span className="trust-icon"><IconCalendar size={17} /></span>
          <div>
            <strong>Release calendar</strong>
            <span>Theatrical dates for your region</span>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon"><IconClock size={17} /></span>
          <div>
            <strong>Live air times</strong>
            <span>Anime episodes in your timezone</span>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon"><span className="trust-glyph">ア</span></span>
          <div>
            <strong>Movies + anime</strong>
            <span>One place, always up to date</span>
          </div>
        </div>
      </div>
    </section>
  );
}
