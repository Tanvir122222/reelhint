import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot.jsx';
import { MovieCard } from '../components/MediaCard.jsx';
import { ErrorState, Note } from '../components/States.jsx';
import TrailerModal from '../components/TrailerModal.jsx';
import {
  IconArrowRight,
  IconClock,
  IconExternal,
  IconFilm,
  IconInfo,
  IconPlay,
} from '../components/Icons.jsx';
import { useRegion } from '../context/RegionContext.jsx';
import { getMovieDetails } from '../lib/api.js';
import {
  RELEASE_TYPES,
  formatDate,
  formatRuntime,
  movieReleaseInfo,
  movieStatus,
  movieTitle,
  providersFor,
  releaseCountdown,
  tmdbImage,
} from '../lib/format.js';
import { useAsync, useDocumentTitle } from '../lib/hooks.js';

function languageName(code) {
  if (!code) return '';
  try {
    return new Intl.DisplayNames(undefined, { type: 'language' }).of(code) || code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

function pickTrailer(movie) {
  const videos = (movie?.videos?.results || []).filter((video) => video.site === 'YouTube' && video.key);
  return (
    videos.find((video) => video.type === 'Trailer' && video.official) ||
    videos.find((video) => video.type === 'Trailer') ||
    videos.find((video) => video.type === 'Teaser') ||
    null
  );
}

function DetailSkeleton() {
  return (
    <div className="container detail-skeleton" aria-hidden="true">
      <div className="detail-skeleton-hero">
        <div className="skeleton skeleton-detail-poster" />
        <div className="detail-skeleton-copy">
          <div className="skeleton skeleton-line w-30" />
          <div className="skeleton skeleton-hero-title" />
          <div className="skeleton skeleton-line w-50" />
          <div className="skeleton skeleton-line w-90" />
          <div className="skeleton skeleton-line w-80" />
          <div className="skeleton skeleton-line w-60" />
        </div>
      </div>
    </div>
  );
}

function CastCard({ person }) {
  const photo = tmdbImage(person.profile_path, 'w185');
  return (
    <div className="cast-card">
      {photo ? (
        <img className="cast-photo" src={photo} alt="" loading="lazy" decoding="async" />
      ) : (
        <div className="cast-photo cast-fallback" aria-hidden="true">
          {person.name?.slice(0, 1) || '?'}
        </div>
      )}
      <div className="cast-copy">
        <strong>{person.name}</strong>
        <span>{person.character || '—'}</span>
      </div>
    </div>
  );
}

export default function MovieDetail() {
  const { id } = useParams();
  const { region, regionInfo } = useRegion();
  const query = useAsync(() => getMovieDetails(id), [id]);
  const movie = query.data;
  const [trailerOpen, setTrailerOpen] = useState(false);

  useEffect(() => {
    setTrailerOpen(false);
  }, [id]);

  useDocumentTitle(movie ? movieTitle(movie) : 'Movie');

  const trailer = useMemo(() => pickTrailer(movie), [movie]);
  const releaseInfo = useMemo(() => (movie ? movieReleaseInfo(movie, region) : null), [movie, region]);
  const providers = useMemo(() => (movie ? providersFor(movie, region) : null), [movie, region]);

  if (query.loading) {
    return (
      <div className="detail-page">
        <DetailSkeleton />
      </div>
    );
  }

  if (query.error || !movie) {
    const missing = /could not (?:find|be found)|not found/i.test(query.error?.message || '');
    return (
      <div className="page-shell">
        <div className="container">
          <ErrorState
            title={missing ? 'We couldn\u2019t find that movie' : undefined}
            message={
              missing
                ? 'This movie isn\u2019t in TMDB\u2019s catalogue. It may have been removed, or the link could be wrong.'
                : query.error?.message || 'We could not find that movie.'
            }
            onRetry={missing ? undefined : query.reload}
          />
          <div className="center-actions">
            <Link to="/movies" className="btn btn-ghost">
              Back to movies
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const title = movieTitle(movie);
  const primaryDate = releaseInfo.primaryDate || movie.release_date;
  const countdown = releaseCountdown(primaryDate);
  const backdrop = tmdbImage(movie.backdrop_path, 'w1280') || tmdbImage(movie.poster_path, 'w780');
  const poster = tmdbImage(movie.poster_path, 'w500');
  const directors = (movie.credits?.crew || []).filter((person) => person.job === 'Director');
  const writers = (movie.credits?.crew || [])
    .filter((person) => ['Screenplay', 'Writer', 'Story'].includes(person.job))
    .filter((person, index, list) => list.findIndex((other) => other.id === person.id) === index)
    .slice(0, 2);
  const cast = (movie.credits?.cast || []).slice(0, 8);
  const recommendations = (movie.recommendations?.results || [])
    .filter((item) => item.poster_path)
    .slice(0, 12);
  const originalTitle = movie.original_title && movie.original_title !== movie.title ? movie.original_title : null;
  const countries = (movie.production_countries || []).map((country) => country.name).join(', ');
  const languages = (movie.spoken_languages || []).map((language) => language.english_name || language.name).join(', ');
  const imdbUrl = movie.imdb_id ? `https://www.imdb.com/title/${movie.imdb_id}/` : movie.external_ids?.imdb_id ? `https://www.imdb.com/title/${movie.external_ids.imdb_id}/` : null;
  const tmdbUrl = `https://www.themoviedb.org/movie/${movie.id}`;

  const infoRows = [
    ['Original title', originalTitle],
    ['Status', movieStatus(movie.status)],
    [`Release in ${regionInfo.name}`, primaryDate ? formatDate(primaryDate) : 'TBA'],
    ['Runtime', movie.runtime ? formatRuntime(movie.runtime) : null],
    ['Language', languages || languageName(movie.original_language)],
    ['Country', countries],
    ['Director', directors.map((person) => person.name).join(', ') || null],
    ['Writers', writers.map((person) => person.name).join(', ') || null],
  ].filter(([, value]) => Boolean(value));

  return (
    <div className="detail-page">
      <section className="detail-hero">
        {backdrop && (
          <div className="detail-backdrop" style={{ backgroundImage: `url(${backdrop})` }} aria-hidden="true" />
        )}
        <div className="detail-hero-shade" aria-hidden="true" />
        <div className="container detail-hero-inner">
          <div className="detail-poster">
            {poster ? (
              <img src={poster} alt={`${title} poster`} width="500" height="750" />
            ) : (
              <div className="poster-fallback" aria-hidden="true">
                <IconFilm size={42} />
              </div>
            )}
          </div>

          <div className="detail-hero-copy">
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link to="/movies">Movies</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{title}</span>
            </nav>

            <h1>{title}</h1>
            {movie.tagline && <p className="detail-tagline">“{movie.tagline}”</p>}

            <div className="detail-meta-row">
              {releaseInfo.certification && (
                <span className="cert-chip" title="Certification for selected region">
                  {releaseInfo.certification}
                </span>
              )}
              <span>{formatDate(primaryDate)}</span>
              {movie.runtime > 0 && (
                <>
                  <span className="meta-dot" aria-hidden="true" />
                  <span>{formatRuntime(movie.runtime)}</span>
                </>
              )}
              <span className="meta-dot" aria-hidden="true" />
              <span>{movieStatus(movie.status)}</span>
              {countdown.days !== null && countdown.days > 0 && (
                <>
                  <span className="meta-dot" aria-hidden="true" />
                  <span className={`release-highlight tone-${countdown.tone}`}>{countdown.label}</span>
                </>
              )}
            </div>

            {movie.genres?.length > 0 && (
              <div className="genre-row">
                {movie.genres.map((genre) => (
                  <span className="genre-chip" key={genre.id}>
                    {genre.name}
                  </span>
                ))}
              </div>
            )}

            <div className="detail-actions">
              {trailer && (
                <button type="button" className="btn btn-primary" onClick={() => setTrailerOpen(true)}>
                  <IconPlay size={18} />
                  Watch trailer
                </button>
              )}
              <a
                className="btn btn-ghost"
                href={providers?.link || tmdbUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {providers ? 'Where to watch' : 'View on TMDB'}
                <IconExternal size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="container detail-layout">
        <article className="detail-main">
          <section className="detail-section">
            <h2>Overview</h2>
            <p className="detail-overview">
              {movie.overview || 'No overview has been published for this movie yet.'}
            </p>
          </section>

          <AdSlot type="responsive" className="detail-ad" />

          <section className="detail-section">
            <div className="detail-section-head">
              <h2>Where to watch in {regionInfo.name}</h2>
              <span className="source-tag">JustWatch via TMDB</span>
            </div>

            {providers ? (
              <div className="providers-card">
                {providers.groups.map((group) => (
                  <div className="provider-group" key={group.key}>
                    <span className="provider-group-label">{group.label}</span>
                    <div className="provider-list">
                      {group.providers.map((provider) => (
                        <span className="provider-chip" key={`${group.key}-${provider.provider_id}`}>
                          {provider.logo_path && (
                            <img
                              src={tmdbImage(provider.logo_path, 'w92')}
                              alt=""
                              loading="lazy"
                              width="24"
                              height="24"
                            />
                          )}
                          {provider.provider_name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
                {providers.link && (
                  <a
                    className="text-link provider-link"
                    href={providers.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    See all watch options on JustWatch
                    <IconExternal size={15} />
                  </a>
                )}
              </div>
            ) : (
              <div className="provider-empty">
                <IconInfo size={20} />
                <p>
                  No official streaming, rent, or buy listings are published for this title in{' '}
                  {regionInfo.name} right now. Try another region from the header.
                </p>
              </div>
            )}
          </section>

          <AdSlot type="native" className="detail-ad" />

          <section className="detail-section">
            <div className="detail-section-head">
              <h2>Release schedule in {regionInfo.name}</h2>
              <span className="source-tag">Region-level dates</span>
            </div>

            {releaseInfo.dates.length ? (
              <div className="release-table">
                {releaseInfo.dates.map((entry, index) => (
                  <div className="release-table-row" key={`${entry.type}-${entry.date}-${index}`}>
                    <span className="release-date-main">{formatDate(entry.date)}</span>
                    <span className="release-type-chip">{RELEASE_TYPES[entry.type] || 'Release'}</span>
                    <span className="release-note">
                      {entry.certification ? `Rated ${entry.certification}` : ''}
                      {entry.certification && entry.note ? ' · ' : ''}
                      {entry.note || ''}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="detail-muted">
                TMDB has no country-specific release dates for {regionInfo.name}. The primary release date is{' '}
                {formatDate(movie.release_date)}.
              </p>
            )}

            <Note>
              Theatrical dates are set at a regional level; individual cinemas choose their own showtimes and
              may open a film on a different day.
            </Note>
          </section>

          <section className="ratings-soon" aria-labelledby="ratings-soon-title">
            <div>
              <span className="eyebrow">On the roadmap</span>
              <h2 id="ratings-soon-title">IMDb, Rotten Tomatoes &amp; Metacritic ratings are coming soon</h2>
              <p>
                We&apos;re integrating live ratings from OMDb. Until that&apos;s ready, we won&apos;t show
                placeholder numbers — every data point on ReelHint is real or not shown at all.
              </p>
            </div>
            <div className="rating-badges" aria-hidden="true">
              <span className="rating-badge is-imdb">IMDb</span>
              <span className="rating-badge is-rt">Rotten Tomatoes</span>
              <span className="rating-badge is-mc">Metacritic</span>
            </div>
          </section>

          {cast.length > 0 && (
            <section className="detail-section">
              <h2>Top cast</h2>
              <div className="cast-grid">
                {cast.map((person) => (
                  <CastCard key={person.id} person={person} />
                ))}
              </div>
            </section>
          )}

          {recommendations.length > 0 && (
            <section className="detail-section">
              <div className="detail-section-head">
                <h2>More like this</h2>
                <span className="source-tag">TMDB recommendations</span>
              </div>
              <div className="card-grid detail-related-grid">
                {recommendations.map((item) => (
                  <MovieCard key={item.id} movie={item} />
                ))}
              </div>
            </section>
          )}

          <AdSlot type="direct" className="detail-ad" />
        </article>

        <aside className="detail-aside">
          <div className="info-card">
            <h2>Movie details</h2>
            <dl className="info-list">
              {infoRows.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="info-links">
              <a href={tmdbUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                TMDB page
                <IconExternal size={14} />
              </a>
              {imdbUrl && (
                <a href={imdbUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                  IMDb title
                  <IconExternal size={14} />
                </a>
              )}
              {movie.homepage && (
                <a
                  href={movie.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm"
                >
                  Official site
                  <IconExternal size={14} />
                </a>
              )}
            </div>
          </div>

          <div className="info-card info-card-tip">
            <span className="info-tip-icon">
              <IconClock size={18} />
            </span>
            <div>
              <strong>Want exact air times?</strong>
              <p>Anime episodes are listed to the minute in your local timezone.</p>
              <Link to="/schedule" className="text-link">
                Open schedule
                <IconArrowRight size={15} />
              </Link>
            </div>
          </div>

          <AdSlot type="banner" className="aside-ad" />
        </aside>
      </div>

      {trailer && trailerOpen && <TrailerModal trailer={trailer} onClose={() => setTrailerOpen(false)} />}
    </div>
  );
}
