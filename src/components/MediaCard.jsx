import { Link } from 'react-router-dom';
import {
  animeFormat,
  animeStatus,
  animeTitle,
  formatDateTime,
  formatFuzzyDate,
  formatShortDate,
  releaseCountdown,
  tmdbImage,
  movieTitle,
} from '../lib/format.js';
import { IconArrowUpRight, IconClock, IconFilm } from './Icons.jsx';

function Poster({ src, alt = '', icon = 'film' }) {
  if (src) {
    return (
      <img
        className="poster-img"
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        width="342"
        height="513"
      />
    );
  }
  return (
    <div className="poster-fallback" aria-hidden="true">
      {icon === 'anime' ? <span className="fallback-glyph">ア</span> : <IconFilm size={34} />}
    </div>
  );
}

export function MovieCard({ movie, badge = null, showDate = false, rank = null }) {
  const title = movieTitle(movie);
  const poster = tmdbImage(movie.poster_path, 'w342');
  const year = movie.release_date ? movie.release_date.slice(0, 4) : 'TBA';
  const countdown = releaseCountdown(movie.release_date);

  let badgeText = badge?.text ?? null;
  let badgeTone = badge?.tone ?? 'neutral';
  if (!badgeText && countdown.days !== null && countdown.days >= 0 && countdown.days <= 45) {
    badgeText = countdown.label;
    badgeTone = countdown.days === 0 ? 'live' : 'gold';
  }

  return (
    <Link to={`/movie/${movie.id}`} className="media-card movie-card" aria-label={`${title} — movie details`}>
      <div className="poster-wrap">
        <Poster src={poster} />
        {rank !== null && <span className="rank-number" aria-hidden="true">{rank}</span>}
        {badgeText && <span className={`card-badge tone-${badgeTone}`}>{badgeText}</span>}
        <span className="poster-hover" aria-hidden="true">
          <IconArrowUpRight size={18} />
        </span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{title}</h3>
        <p className="card-meta">
          {year}
          {showDate && movie.release_date ? ` · ${formatShortDate(movie.release_date)}` : ''}
        </p>
      </div>
    </Link>
  );
}

export function AnimeCard({ anime, badge = null }) {
  const title = animeTitle(anime);
  const cover = anime.coverImage?.extraLarge || anime.coverImage?.large || null;
  const next = anime.nextAiringEpisode;
  const isAiring = anime.status === 'RELEASING';

  let badgeText = badge?.text ?? null;
  let badgeTone = badge?.tone ?? 'neutral';
  if (!badgeText) {
    if (next) {
      badgeText = `Ep ${next.episode} · ${formatShortDate(new Date(next.airingAt * 1000))}`;
      badgeTone = 'live';
    } else if (anime.status === 'NOT_YET_RELEASED') {
      badgeText = 'Upcoming';
      badgeTone = 'gold';
    } else if (isAiring) {
      badgeText = 'Airing';
      badgeTone = 'live';
    }
  }

  const meta = [
    animeFormat(anime.format),
    anime.episodes ? `${anime.episodes} eps` : null,
    anime.seasonYear || anime.startDate?.year || null,
  ]
    .filter(Boolean)
    .join(' · ');

  let scheduleLine = null;
  if (next) {
    scheduleLine = `Next: Ep ${next.episode} · ${formatDateTime(next.airingAt)}`;
  } else if (anime.status === 'NOT_YET_RELEASED' && anime.startDate?.year) {
    scheduleLine = `Releases ${formatFuzzyDate(anime.startDate)}`;
  } else {
    scheduleLine = animeStatus(anime.status);
  }

  return (
    <Link to={`/anime/${anime.id}`} className="media-card anime-card" aria-label={`${title} — anime details`}>
      <div className="poster-wrap">
        <Poster src={cover} icon="anime" />
        {badgeText && <span className={`card-badge tone-${badgeTone}`}>{badgeText}</span>}
        <span className="poster-hover" aria-hidden="true">
          <IconArrowUpRight size={18} />
        </span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{title}</h3>
        <p className="card-meta">{meta || 'Anime'}</p>
        {scheduleLine && (
          <p className={`card-schedule-line${next ? ' is-live' : ''}`}>
            {next && <IconClock size={13} />}
            <span>{scheduleLine}</span>
          </p>
        )}
      </div>
    </Link>
  );
}
