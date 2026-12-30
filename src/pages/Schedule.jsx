import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot.jsx';
import { ScheduleRow } from '../components/Episode.jsx';
import { MovieCard } from '../components/MediaCard.jsx';
import {
  EmptyState,
  ErrorState,
  GridSkeleton,
  Note,
  ScheduleSkeleton,
} from '../components/States.jsx';
import {
  IconArrowRight,
  IconCalendar,
  IconFilm,
  IconGlobe,
  IconSparkles,
} from '../components/Icons.jsx';
import { useRegion } from '../context/RegionContext.jsx';
import { getAiringSchedule, getNowPlayingMovies, getUpcomingMovies } from '../lib/api.js';
import {
  addDays,
  dayLabel,
  daysUntil,
  formatDate,
  formatLongDate,
  formatTime,
  localDateKey,
  monthDayLabel,
  movieTitle,
  parseDateOnly,
  releaseCountdown,
  startOfLocalDay,
  timeZoneLabel,
  tmdbImage,
} from '../lib/format.js';
import { useAsync, useDocumentTitle, useNow } from '../lib/hooks.js';

function ScheduleClock() {
  const now = useNow(15000);
  return (
    <div className="schedule-clock" aria-label="Current local date and time">
      <span className="status-dot" aria-hidden="true" />
      <div>
        <strong>{formatTime(now / 1000)}</strong>
        <span>
          {formatLongDate(new Date(now))} · {timeZoneLabel()}
        </span>
      </div>
    </div>
  );
}

function AnimeScheduleView() {
  const now = useNow(1000);
  const todayKey = localDateKey(new Date());

  const days = useMemo(() => {
    const today = startOfLocalDay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    return Array.from({ length: 7 }, (_, index) => addDays(today, index));
  }, [todayKey]);

  const fromSeconds = Math.floor(days[0].getTime() / 1000);
  const toSeconds = Math.floor(addDays(days[0], 7).getTime() / 1000);

  const scheduleQuery = useAsync(() => getAiringSchedule(fromSeconds, toSeconds, 4), [fromSeconds, toSeconds], {
    autoRefreshMs: 5 * 60 * 1000,
    keepPreviousData: true,
  });

  const [selectedKey, setSelectedKey] = useState(todayKey);

  useEffect(() => {
    if (!days.some((day) => localDateKey(day) === selectedKey)) setSelectedKey(todayKey);
  }, [days, selectedKey, todayKey]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const slot of scheduleQuery.data || []) {
      const key = localDateKey(slot.airingAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(slot);
    }
    return map;
  }, [scheduleQuery.data]);

  const selectedDay = days.find((day) => localDateKey(day) === selectedKey) || days[0];
  const selectedSlots = grouped.get(localDateKey(selectedDay)) || [];
  const totalEpisodes = scheduleQuery.data?.length || 0;

  const nextPopulatedDay = days.find(
    (day) => localDateKey(day) !== selectedKey && (grouped.get(localDateKey(day)) || []).length > 0,
  );

  const updatedLabel = scheduleQuery.updatedAt
    ? new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(
        new Date(scheduleQuery.updatedAt),
      )
    : null;

  return (
    <section className="schedule-view" aria-labelledby="anime-schedule-title">
      <div className="schedule-view-head">
        <div>
          <span className="eyebrow">
            <IconSparkles size={15} /> Anime airing schedule
          </span>
          <h2 id="anime-schedule-title">Next seven days, in your timezone</h2>
          <p>
            Every slot below is a real airing time from AniList. Times are shown in {timeZoneLabel()} and
            countdowns update live.
          </p>
        </div>
        <div className="schedule-view-status">
          <span className="status-pill">
            <span className="status-dot" aria-hidden="true" />
            {scheduleQuery.isRefreshing
              ? 'Refreshing…'
              : updatedLabel
                ? `Updated ${updatedLabel}`
                : 'Syncing…'}
          </span>
          <span className="schedule-auto-note">Auto-refreshes every 5 minutes</span>
        </div>
      </div>

      <div className="day-tabs" role="tablist" aria-label="Choose a day">
        {days.map((day) => {
          const key = localDateKey(day);
          const count = grouped.get(key)?.length || 0;
          const active = key === localDateKey(selectedDay);
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              className={`day-tab${active ? ' is-active' : ''}`}
              onClick={() => setSelectedKey(key)}
            >
              <span className="day-tab-name">{dayLabel(day)}</span>
              <span className="day-tab-date">{monthDayLabel(day)}</span>
              <span className={`day-tab-count${count ? '' : ' is-zero'}`}>
                {count ? `${count} ${count === 1 ? 'episode' : 'episodes'}` : 'No episodes'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="schedule-day-head">
        <h3>
          {dayLabel(selectedDay)} <span>· {formatDate(selectedDay)}</span>
        </h3>
        <span>
          {selectedSlots.length} {selectedSlots.length === 1 ? 'episode' : 'episodes'}
          {totalEpisodes ? ` across ${totalEpisodes} this week` : ''}
        </span>
      </div>

      {scheduleQuery.loading && !scheduleQuery.data ? (
        <ScheduleSkeleton rows={6} />
      ) : scheduleQuery.error ? (
        <ErrorState message={scheduleQuery.error.message} onRetry={scheduleQuery.reload} />
      ) : selectedSlots.length ? (
        <div className="schedule-list">
          {selectedSlots.map((slot) => (
            <ScheduleRow key={slot.id} slot={slot} now={now} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={`No episodes listed for ${dayLabel(selectedDay).toLowerCase()}`}
          message="Schedules occasionally leave a gap between seasons. Check another day in the week."
        >
          {nextPopulatedDay && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setSelectedKey(localDateKey(nextPopulatedDay))}
            >
              Jump to {dayLabel(nextPopulatedDay)}
              <IconArrowRight size={15} />
            </button>
          )}
        </EmptyState>
      )}

      <AdSlot type="responsive" className="schedule-ad" />
      <AdSlot type="banner" className="schedule-ad" />
      <AdSlot type="native" className="schedule-ad" />
      <AdSlot type="direct" className="schedule-ad" />

      <Note>
        Air times come directly from AniList and are converted to your device&apos;s timezone. Broadcasters can
        shift an episode at short notice — the schedule refreshes automatically, and the title page always has
        the latest listed time.
      </Note>
    </section>
  );
}

function MovieReleaseRow({ movie }) {
  const date = parseDateOnly(movie.release_date);
  const countdown = releaseCountdown(movie.release_date);
  const poster = tmdbImage(movie.poster_path, 'w185');
  const monthShort = date
    ? new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date)
    : 'TBA';

  return (
    <Link to={`/movie/${movie.id}`} className="release-row" aria-label={`${movieTitle(movie)} — release details`}>
      <div className={`release-date-block tone-${countdown.tone}`} aria-hidden="true">
        <strong>{date ? date.getDate() : '—'}</strong>
        <span>{monthShort}</span>
      </div>
      {poster ? (
        <img className="release-poster" src={poster} alt="" loading="lazy" decoding="async" />
      ) : (
        <div className="release-poster poster-fallback" aria-hidden="true">
          <IconFilm size={20} />
        </div>
      )}
      <div className="release-info">
        <h4>{movieTitle(movie)}</h4>
        <p>
          {formatLongDate(movie.release_date)} · {countdown.label}
        </p>
      </div>
      <span className={`release-pill tone-${countdown.tone}`}>
        {countdown.days === 0 ? 'Today' : countdown.days > 0 ? `In ${countdown.days}d` : countdown.label}
      </span>
      <span className="release-arrow" aria-hidden="true">
        <IconArrowRight size={18} />
      </span>
    </Link>
  );
}

function MovieScheduleView() {
  const { region, regionInfo } = useRegion();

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

  const groupedUpcoming = useMemo(() => {
    const groups = [];
    let currentLabel = '';
    for (const movie of (upcoming.data || []).slice(0, 20)) {
      const date = parseDateOnly(movie.release_date);
      const label = date
        ? new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(date)
        : 'Release date TBA';
      if (label !== currentLabel) {
        currentLabel = label;
        groups.push({ label, movies: [] });
      }
      groups[groups.length - 1].movies.push(movie);
    }
    return groups;
  }, [upcoming.data]);

  return (
    <section className="schedule-view" aria-labelledby="movie-schedule-title">
      <div className="schedule-view-head">
        <div>
          <span className="eyebrow">
            <IconFilm size={15} /> Movie release calendar
          </span>
          <h2 id="movie-schedule-title">In theatres &amp; on the horizon</h2>
          <p>
            Theatrical release dates for {regionInfo.flag} {regionInfo.name}, powered by TMDB. Change your
            region in the header to see another country.
          </p>
        </div>
        <div className="schedule-view-status">
          <span className="status-pill">
            <IconGlobe size={14} />
            {regionInfo.name}
          </span>
          <span className="schedule-auto-note">Dates are region-level; showtimes vary by cinema</span>
        </div>
      </div>

      <div className="schedule-subsection">
        <div className="subsection-head">
          <h3>
            <span className="status-dot" aria-hidden="true" /> In theatres now
          </h3>
          <Link to="/movies" className="text-link">
            Browse all movies
            <IconArrowRight size={16} />
          </Link>
        </div>

        {nowPlaying.loading ? (
          <GridSkeleton count={6} />
        ) : nowPlaying.error ? (
          <ErrorState message={nowPlaying.error.message} onRetry={nowPlaying.reload} compact />
        ) : nowPlaying.data?.length ? (
          <div className="card-grid schedule-movie-grid">
            {nowPlaying.data
              .slice(0, 12)
              .map((movie) => (
                <MovieCard key={movie.id} movie={movie} badge={{ text: 'In theatres', tone: 'live' }} />
              ))}
          </div>
        ) : (
          <EmptyState
            title="No now-playing titles found"
            message={`TMDB has no in-theatre listings for ${regionInfo.name} right now. Try another region from the header.`}
          />
        )}
      </div>

      <AdSlot type="responsive" className="schedule-ad" />
      <AdSlot type="banner" className="schedule-ad" />
      <AdSlot type="native" className="schedule-ad" />
      <AdSlot type="direct" className="schedule-ad" />

      <div className="schedule-subsection">
        <div className="subsection-head">
          <h3>
            <IconCalendar size={19} /> Coming soon
          </h3>
          <span className="subsection-note">Sorted by nearest release date</span>
        </div>

        {upcoming.loading ? (
          <ScheduleSkeleton rows={6} />
        ) : upcoming.error ? (
          <ErrorState message={upcoming.error.message} onRetry={upcoming.reload} compact />
        ) : groupedUpcoming.length ? (
          <div className="release-timeline">
            {groupedUpcoming.map((group) => (
              <Fragment key={group.label}>
                <h4 className="release-month">{group.label}</h4>
                <div className="release-list">
                  {group.movies.map((movie) => (
                    <MovieReleaseRow key={movie.id} movie={movie} />
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No upcoming releases listed"
            message={`TMDB has no upcoming theatrical listings for ${regionInfo.name} yet. Try another region from the header.`}
          />
        )}
      </div>

      <Note>
        Theatrical release dates are region-level and can shift due to festival runs, limited releases, or
        local distribution. ReelHint does not list individual cinema showtimes — check your local cinema for
        exact screenings.
      </Note>
    </section>
  );
}

export default function Schedule() {
  useDocumentTitle('Release & airing schedule');
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedView = searchParams.get('view');
  const view = requestedView === 'movies' ? 'movies' : 'anime';

  const setView = (nextView) => {
    const next = new URLSearchParams(searchParams);
    if (nextView === 'anime') next.delete('view');
    else next.set('view', nextView);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="page-shell">
      <div className="container">
        <header className="page-header schedule-header">
          <div>
            <span className="eyebrow">
              <IconCalendar size={15} /> Schedule
            </span>
            <h1>
              Your week in <span className="grad-text">premieres.</span>
            </h1>
            <p>
              Seven days of anime air times and the next theatrical releases, in one place — synced to your
              local clock and refreshed automatically.
            </p>
          </div>
          <ScheduleClock />
        </header>

        <div className="schedule-switch" role="tablist" aria-label="Choose schedule type">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'anime'}
            className={`schedule-switch-btn${view === 'anime' ? ' is-active' : ''}`}
            onClick={() => setView('anime')}
          >
            <IconSparkles size={19} />
            <span>
              <strong>Anime airing</strong>
              <small>Next 7 days · to the minute</small>
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'movies'}
            className={`schedule-switch-btn${view === 'movies' ? ' is-active' : ''}`}
            onClick={() => setView('movies')}
          >
            <IconFilm size={19} />
            <span>
              <strong>Movie releases</strong>
              <small>In theatres &amp; coming soon</small>
            </span>
          </button>
        </div>

        {view === 'anime' ? <AnimeScheduleView /> : <MovieScheduleView />}
      </div>
    </div>
  );
}
