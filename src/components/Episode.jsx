import { Link } from 'react-router-dom';
import { animeTitle, compactCountdown, formatDateTime, formatTime } from '../lib/format.js';
import { IconArrowRight, IconClock } from './Icons.jsx';

/** Compact card used in the "Airing next" rail. */
export function EpisodeCard({ slot, now }) {
  const { media, episode, airingAt } = slot;
  const title = animeTitle(media);
  const cover = media.coverImage?.large || media.coverImage?.extraLarge;
  const ended = airingAt * 1000 <= now;

  return (
    <Link to={`/anime/${media.id}`} className="episode-card" aria-label={`${title}, episode ${episode}`}>
      <div className="episode-cover-wrap">
        {cover ? (
          <img className="episode-cover" src={cover} alt="" loading="lazy" decoding="async" />
        ) : (
          <div className="episode-cover poster-fallback" aria-hidden="true">ア</div>
        )}
      </div>
      <div className="episode-body">
        <span className={`episode-tag${ended ? ' is-ended' : ''}`}>
          <span className="pulse-dot" aria-hidden="true" />
          Episode {episode}
        </span>
        <h3 className="episode-title">{title}</h3>
        <p className="episode-when">{formatDateTime(airingAt)}</p>
        <p className="episode-countdown">
          <IconClock size={14} />
          {ended ? 'Aired' : `in ${compactCountdown(airingAt * 1000, now)}`}
        </p>
      </div>
    </Link>
  );
}

/** Wide row used on the Schedule page. */
export function ScheduleRow({ slot, now }) {
  const { media, episode, airingAt } = slot;
  const title = animeTitle(media);
  const cover = media.coverImage?.large || media.coverImage?.extraLarge;
  const ended = airingAt * 1000 <= now;

  return (
    <Link to={`/anime/${media.id}`} className={`schedule-row${ended ? ' is-ended' : ''}`}>
      <time className="schedule-time" dateTime={new Date(airingAt * 1000).toISOString()}>
        <strong>{formatTime(airingAt)}</strong>
        <span>{ended ? 'Aired' : `in ${compactCountdown(airingAt * 1000, now)}`}</span>
      </time>
      {cover ? (
        <img className="schedule-thumb" src={cover} alt="" loading="lazy" decoding="async" />
      ) : (
        <div className="schedule-thumb poster-fallback" aria-hidden="true">ア</div>
      )}
      <div className="schedule-info">
        <h3>{title}</h3>
        <p>
          Episode {episode} · {formatDateTime(airingAt)}
        </p>
      </div>
      <span className="schedule-arrow" aria-hidden="true">
        <IconArrowRight size={18} />
      </span>
    </Link>
  );
}
