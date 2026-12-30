import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot.jsx';
import { AnimeCard } from '../components/MediaCard.jsx';
import { ErrorState, Note } from '../components/States.jsx';
import TrailerModal from '../components/TrailerModal.jsx';
import {
  IconArrowRight,
  IconClock,
  IconExternal,
  IconInfo,
  IconPlay,
  IconSparkles,
} from '../components/Icons.jsx';
import { getAnimeDetails } from '../lib/api.js';
import {
  animeFormat,
  animeSecondaryTitle,
  animeStatus,
  animeTitle,
  compactCountdown,
  detailedCountdown,
  externalLinkHost,
  formatDateTime,
  formatFuzzyDate,
  isYouTubeTrailer,
  normalizeAnimeDescription,
  seasonLabel,
  timeZoneLabel,
} from '../lib/format.js';
import { useAsync, useDocumentTitle, useNow } from '../lib/hooks.js';

const SOURCE_LABELS = {
  ORIGINAL: 'Original work',
  MANGA: 'Manga',
  LIGHT_NOVEL: 'Light novel',
  VISUAL_NOVEL: 'Visual novel',
  VIDEO_GAME: 'Video game',
  NOVEL: 'Novel',
  WEB_NOVEL: 'Web novel',
  MUSIC: 'Music',
  OTHER: 'Other',
};

function AiringSchedulePanel({ anime }) {
  const now = useNow(1000);
  const next = anime.nextAiringEpisode;

  const slots = useMemo(() => {
    const list = [...(anime.airingSchedule?.nodes || [])];
    if (next && !list.some((slot) => slot.airingAt === next.airingAt)) {
      list.unshift({ id: 'next-airing', episode: next.episode, airingAt: next.airingAt });
    }
    const seen = new Set();
    return list
      .filter((slot) => slot?.airingAt && slot.airingAt * 1000 > now - 5 * 60 * 1000)
      .filter((slot) => {
        if (seen.has(slot.airingAt)) return false;
        seen.add(slot.airingAt);
        return true;
      })
      .sort((a, b) => a.airingAt - b.airingAt)
      .slice(0, 10);
  }, [anime.airingSchedule, next, now]);

  const nextEnded = next ? next.airingAt * 1000 <= now : false;
  const upcomingAfterNext = next ? slots.filter((slot) => slot.airingAt !== next.airingAt) : slots;

  return (
    <section className="detail-section airing-panel" id="airing-schedule" aria-labelledby="airing-title">
      <div className="detail-section-head">
        <h2 id="airing-title">Airing schedule</h2>
        <span className="source-tag">Your local time · {timeZoneLabel()}</span>
      </div>

      {next ? (
        <div className={`next-airing-card${nextEnded ? ' is-airing' : ''}`}>
          <div className="next-airing-copy">
            <span className="live-pill">
              <span className="pulse-dot" aria-hidden="true" />
              {nextEnded ? 'Airing now' : `Episode ${next.episode}`}
            </span>
            <h3>{formatDateTime(next.airingAt)}</h3>
            <p>
              {nextEnded ? 'This episode is airing now.' : 'Airs in '}
              {!nextEnded && <strong>{detailedCountdown(next.airingAt * 1000, now)}</strong>}
            </p>
          </div>
          <div className="next-airing-clock" aria-hidden="true">
            <IconClock size={30} />
          </div>
        </div>
      ) : anime.status === 'NOT_YET_RELEASED' ? (
        <div className="next-airing-card is-muted">
          <div className="next-airing-copy">
            <span className="eyebrow">Not yet released</span>
            <h3>Premieres {formatFuzzyDate(anime.startDate)}</h3>
            <p>Episode air times will appear here as soon as the broadcaster confirms them.</p>
          </div>
          <div className="next-airing-clock" aria-hidden="true">
            <IconSparkles size={28} />
          </div>
        </div>
      ) : (
        <div className="next-airing-card is-muted">
          <div className="next-airing-copy">
            <span className="eyebrow">No upcoming episodes listed</span>
            <h3>{animeStatus(anime.status)}</h3>
            <p>
              {anime.endDate?.year
                ? `This title finished airing around ${formatFuzzyDate(anime.endDate)}. No further episodes are scheduled.`
                : 'There are no future episodes listed on AniList for this title right now.'}
            </p>
          </div>
          <div className="next-airing-clock" aria-hidden="true">
            <IconInfo size={28} />
          </div>
        </div>
      )}

      {upcomingAfterNext.length > 0 && (
        <>
          <h3 className="airing-subtitle">Up next</h3>
          <div className="airing-list">
            {upcomingAfterNext.map((slot) => {
              const ended = slot.airingAt * 1000 <= now;
              return (
                <div className="airing-row" key={`${slot.airingAt}-${slot.episode}`}>
                  <div className="airing-row-date">
                    <strong>{formatDateTime(slot.airingAt)}</strong>
                    <span>Episode {slot.episode}</span>
                  </div>
                  <span className={`airing-row-count${ended ? ' is-ended' : ''}`}>
                    {ended ? 'Aired' : `in ${compactCountdown(slot.airingAt * 1000, now)}`}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      <Note>
        Air times come from AniList and are converted to {timeZoneLabel()}. Broadcasters can change a schedule
        at short notice, so refresh the page if a listed time has just passed.
      </Note>
    </section>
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
        </div>
      </div>
    </div>
  );
}

export default function AnimeDetail() {
  const { id } = useParams();
  const query = useAsync(() => getAnimeDetails(id), [id], {
    autoRefreshMs: 5 * 60 * 1000,
    keepPreviousData: true,
  });
  const anime = query.data;
  const [trailerOpen, setTrailerOpen] = useState(false);

  useEffect(() => {
    setTrailerOpen(false);
  }, [id]);

  useDocumentTitle(anime ? animeTitle(anime) : 'Anime');

  const hasTrailer = isYouTubeTrailer(anime?.trailer);

  if (query.loading && !anime) {
    return (
      <div className="detail-page">
        <DetailSkeleton />
      </div>
    );
  }

  if (query.error || !anime) {
    const missing = /could not (?:find|be found)|not found/i.test(query.error?.message || '');
    return (
      <div className="page-shell">
        <div className="container">
          <ErrorState
            title={missing ? 'We couldn\u2019t find that anime' : undefined}
            message={
              missing
                ? 'This anime isn\u2019t listed on AniList, or the link is wrong. Try searching for it instead.'
                : query.error?.message || 'We could not find that anime.'
            }
            onRetry={missing ? undefined : query.reload}
          />
          <div className="center-actions">
            <Link to="/anime" className="btn btn-ghost">
              Back to anime
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const title = animeTitle(anime);
  const secondaryTitle = animeSecondaryTitle(anime);
  const banner = anime.bannerImage || anime.coverImage?.extraLarge || anime.coverImage?.large;
  const cover = anime.coverImage?.extraLarge || anime.coverImage?.large;
  const synopsis = normalizeAnimeDescription(anime.description);
  const paragraphs = synopsis ? synopsis.split(/\n+/).filter(Boolean) : [];

  const streamingLinks = (anime.externalLinks || []).filter(
    (link) => link.type === 'STREAMING' && link.url,
  );
  const infoLink = (anime.externalLinks || []).find((link) => link.type === 'INFO' && link.url);
  const studios = (anime.studios?.nodes || []).map((studio) => studio.name).join(', ');

  const relations = (anime.relations?.edges || [])
    .filter((edge) => edge.node?.type === 'ANIME' && !edge.node?.isAdult && edge.node?.id !== anime.id)
    .slice(0, 10);

  const recommendations = (anime.recommendations?.nodes || [])
    .map((node) => node.mediaRecommendation)
    .filter((item) => item && item.type === 'ANIME' && !item.isAdult && item.id !== anime.id)
    .slice(0, 12);

  const infoRows = [
    ['Format', animeFormat(anime.format)],
    ['Episodes', anime.episodes ? `${anime.episodes}` : 'Unknown'],
    ['Episode length', anime.duration ? `${anime.duration} min` : null],
    ['Status', animeStatus(anime.status)],
    ['Season', anime.season && anime.seasonYear ? seasonLabel(anime.season, anime.seasonYear) : null],
    ['Premiered', anime.startDate?.year ? formatFuzzyDate(anime.startDate) : null],
    [
      'Finished',
      anime.status === 'FINISHED' && anime.endDate?.year ? formatFuzzyDate(anime.endDate) : null,
    ],
    ['Studio', studios || null],
    ['Source', SOURCE_LABELS[anime.source] || (anime.source ? anime.source.replaceAll('_', ' ').toLowerCase() : null)],
    ['Native title', anime.title?.native && anime.title.native !== title ? anime.title.native : null],
  ].filter(([, value]) => Boolean(value));

  const heroPrimary = anime.nextAiringEpisode
    ? { href: '#airing-schedule', label: `Episode ${anime.nextAiringEpisode.episode} air time`, icon: <IconClock size={18} /> }
    : streamingLinks.length
      ? { href: '#official-streaming', label: 'Watch officially', icon: <IconPlay size={17} /> }
      : null;

  return (
    <div className="detail-page anime-detail">
      <section className="detail-hero anime-hero">
        {banner && (
          <div className="detail-backdrop anime-backdrop" style={{ backgroundImage: `url(${banner})` }} aria-hidden="true" />
        )}
        <div className="detail-hero-shade" aria-hidden="true" />
        <div className="container detail-hero-inner">
          <div className="detail-poster anime-poster">
            {cover ? (
              <img src={cover} alt={`${title} cover`} width="500" height="700" />
            ) : (
              <div className="poster-fallback" aria-hidden="true">
                ア
              </div>
            )}
          </div>

          <div className="detail-hero-copy">
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link to="/anime">Anime</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{title}</span>
            </nav>

            <h1>{title}</h1>
            {secondaryTitle && <p className="detail-secondary-title">{secondaryTitle}</p>}

            <div className="detail-meta-row">
              <span className="cert-chip is-anime">{animeFormat(anime.format)}</span>
              <span>{animeStatus(anime.status)}</span>
              {anime.episodes && (
                <>
                  <span className="meta-dot" aria-hidden="true" />
                  <span>{anime.episodes} episodes</span>
                </>
              )}
              {anime.season && anime.seasonYear && (
                <>
                  <span className="meta-dot" aria-hidden="true" />
                  <span>{seasonLabel(anime.season, anime.seasonYear)}</span>
                </>
              )}
            </div>

            {anime.genres?.length > 0 && (
              <div className="genre-row">
                {anime.genres.map((genre) => (
                  <span className="genre-chip" key={genre}>
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <div className="detail-actions">
              {heroPrimary && (
                <a href={heroPrimary.href} className="btn btn-primary">
                  {heroPrimary.icon}
                  {heroPrimary.label}
                </a>
              )}
              {hasTrailer && (
                <button
                  type="button"
                  className={`btn ${heroPrimary ? 'btn-ghost' : 'btn-primary'}`}
                  onClick={() => setTrailerOpen(true)}
                >
                  <IconPlay size={18} />
                  Watch trailer
                </button>
              )}
              <a href={anime.siteUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                AniList page
                <IconExternal size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="container detail-layout">
        <article className="detail-main">
          <section className="detail-section">
            <h2>Synopsis</h2>
            {paragraphs.length ? (
              <div className="detail-overview">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            ) : (
              <p className="detail-muted">No synopsis has been published for this title yet.</p>
            )}
          </section>

          <AiringSchedulePanel anime={anime} />

          <AdSlot type="responsive" className="detail-ad" />

          <section className="detail-section" id="official-streaming">
            <div className="detail-section-head">
              <h2>Where to watch officially</h2>
              <span className="source-tag">Links via AniList</span>
            </div>
            {streamingLinks.length ? (
              <div className="official-links">
                {streamingLinks.map((link) => (
                  <a
                    key={link.id || link.url}
                    className="official-link"
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="official-link-site">{link.site}</span>
                    <span className="official-link-host">
                      {externalLinkHost(link.url)}
                      <IconExternal size={14} />
                    </span>
                  </a>
                ))}
              </div>
            ) : (
              <div className="provider-empty">
                <IconInfo size={20} />
                <p>
                  No official streaming links are listed for this title yet. Availability varies by region —
                  check the AniList page for updates.
                </p>
              </div>
            )}
            <Note>
              ReelHint only links to official streaming services listed on AniList. Availability and pricing
              vary by country.
            </Note>
          </section>

          <AdSlot type="native" className="detail-ad" />

          <section className="ratings-soon" aria-labelledby="anime-ratings-soon-title">
            <div>
              <span className="eyebrow">On the roadmap</span>
              <h2 id="anime-ratings-soon-title">Critic &amp; audience ratings are coming soon</h2>
              <p>
                We&apos;re adding live IMDb, Rotten Tomatoes and Metacritic scores through OMDb. Until then,
                there are no placeholder scores on ReelHint — only real schedules and verified links.
              </p>
            </div>
            <div className="rating-badges" aria-hidden="true">
              <span className="rating-badge is-imdb">IMDb</span>
              <span className="rating-badge is-rt">Rotten Tomatoes</span>
              <span className="rating-badge is-mc">Metacritic</span>
            </div>
          </section>

          {relations.length > 0 && (
            <section className="detail-section">
              <div className="detail-section-head">
                <h2>Related anime</h2>
                <span className="source-tag">Sequels, prequels &amp; side stories</span>
              </div>
              <div className="card-grid detail-related-grid">
                {relations.map((edge) => (
                  <AnimeCard key={`${edge.relationType}-${edge.node.id}`} anime={edge.node} />
                ))}
              </div>
            </section>
          )}

          {recommendations.length > 0 && (
            <section className="detail-section">
              <div className="detail-section-head">
                <h2>More like this</h2>
                <span className="source-tag">AniList recommendations</span>
              </div>
              <div className="card-grid detail-related-grid">
                {recommendations.map((item) => (
                  <AnimeCard key={item.id} anime={item} />
                ))}
              </div>
            </section>
          )}

          <AdSlot type="direct" className="detail-ad" />
        </article>

        <aside className="detail-aside">
          <div className="info-card">
            <h2>Anime details</h2>
            <dl className="info-list">
              {infoRows.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="info-links">
              <a href={anime.siteUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                AniList page
                <IconExternal size={14} />
              </a>
              {infoLink && (
                <a href={infoLink.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                  Official site
                  <IconExternal size={14} />
                </a>
              )}
              {streamingLinks[0] && (
                <a
                  href="#official-streaming"
                  className="btn btn-ghost btn-sm"
                  aria-label="Jump to official streaming links"
                >
                  Streaming links
                  <IconArrowRight size={14} />
                </a>
              )}
            </div>
          </div>

          <div className="info-card info-card-tip">
            <span className="info-tip-icon">
              <IconClock size={18} />
            </span>
            <div>
              <strong>Timezones, handled</strong>
              <p>Every air time on this page is already converted to {timeZoneLabel()}.</p>
              <Link to="/schedule" className="text-link">
                Full weekly schedule
                <IconArrowRight size={15} />
              </Link>
            </div>
          </div>

          <AdSlot type="banner" className="aside-ad" />
        </aside>
      </div>

      {hasTrailer && trailerOpen && (
        <TrailerModal trailer={anime.trailer} onClose={() => setTrailerOpen(false)} />
      )}
    </div>
  );
}
