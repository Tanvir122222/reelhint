/* Formatting, date/time and normalisation helpers. No fake data here. */

export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/';

export function tmdbImage(path, size = 'w500') {
  return path ? `${TMDB_IMAGE_BASE}${size}${path}` : null;
}

export function movieTitle(movie) {
  return movie?.title || movie?.original_title || 'Untitled movie';
}

export function animeTitle(anime) {
  const title = anime?.title || {};
  return title.english || title.romaji || title.userPreferred || title.native || 'Untitled anime';
}

export function animeSecondaryTitle(anime) {
  const title = anime?.title || {};
  const primary = animeTitle(anime);
  for (const candidate of [title.romaji, title.native, title.userPreferred]) {
    if (candidate && candidate !== primary) return candidate;
  }
  return '';
}

/* ---------------------------- dates ---------------------------- */

export function parseDateOnly(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));
  if (!match) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value, options = {}) {
  const date = parseDateOnly(value);
  if (!date) return 'TBA';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(date);
}

export function formatShortDate(value) {
  return formatDate(value, { year: undefined });
}

export function formatLongDate(value) {
  return formatDate(value, { weekday: 'long', month: 'long' });
}

export function formatTime(unixSeconds) {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(unixSeconds * 1000));
}

export function formatDateTime(unixSeconds) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(unixSeconds * 1000));
}

export function startOfLocalDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function localDateKey(dateOrUnix) {
  const date = typeof dateOrUnix === 'number' ? new Date(dateOrUnix * 1000) : new Date(dateOrUnix);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dayLabel(date) {
  const today = startOfLocalDay();
  const target = startOfLocalDay(date);
  const diff = Math.round((target - today) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(date);
}

export function shortDayLabel(date) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date);
}

export function monthDayLabel(date) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
}

/** Whole days from today to a date-only string. Negative = already released. */
export function daysUntil(value) {
  const date = parseDateOnly(value);
  if (!date) return null;
  const target = startOfLocalDay(date);
  const today = startOfLocalDay();
  return Math.round((target - today) / 86400000);
}

export function releaseCountdown(value) {
  const days = daysUntil(value);
  if (days === null) return { label: 'Release date TBA', tone: 'neutral', days: null };
  if (days < 0) return { label: 'Released', tone: 'released', days };
  if (days === 0) return { label: 'Opens today', tone: 'today', days };
  if (days === 1) return { label: 'Opens tomorrow', tone: 'soon', days };
  return { label: `In ${days} days`, tone: 'soon', days };
}

export function timeZoneLabel() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'your local time';
  } catch {
    return 'your local time';
  }
}

export function formatRuntime(minutes) {
  if (!minutes) return '—';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (!hours) return `${mins}m`;
  return `${hours}h ${mins}m`;
}

/* --------------------------- countdowns --------------------------- */

export function countdownParts(targetMs, nowMs = Date.now()) {
  const remaining = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(remaining / 1000);
  return {
    ended: targetMs <= nowMs,
    totalSeconds,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/** Compact live countdown, e.g. "2d 4h", "3h 12m", "08m 41s". */
export function compactCountdown(targetMs, nowMs = Date.now()) {
  const { ended, days, hours, minutes, seconds } = countdownParts(targetMs, nowMs);
  if (ended) return 'Airing now';
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

/** Larger countdown with seconds while under a day. */
export function detailedCountdown(targetMs, nowMs = Date.now()) {
  const { ended, days, hours, minutes, seconds } = countdownParts(targetMs, nowMs);
  if (ended) return 'Aired';
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

/* ------------------------- movies helpers ------------------------- */

export const RELEASE_TYPES = {
  1: 'Premiere',
  2: 'Limited theatrical',
  3: 'Theatrical',
  4: 'Digital',
  5: 'Physical',
  6: 'TV',
};

export function movieReleaseInfo(movie, region) {
  const results = movie?.release_dates?.results || [];
  const regional = results.find((entry) => entry.iso_3166_1 === region);
  const dates = (regional?.release_dates || [])
    .filter((entry) => entry.release_date)
    .map((entry) => ({
      date: entry.release_date,
      type: entry.type,
      note: entry.note,
      certification: entry.certification,
      language: entry.iso_639_1,
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const valid = dates.filter((entry) => parseDateOnly(entry.date));
  const theatrical = valid.find((entry) => entry.type === 2 || entry.type === 3) || valid[0];
  const certification = valid.find((entry) => entry.certification)?.certification || '';

  // Collapse duplicate entries (some regions list the same date/type twice).
  const seen = new Set();
  const unique = valid.filter((entry) => {
    const key = `${entry.type}|${entry.date.slice(0, 10)}|${entry.note}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return {
    dates: unique,
    primaryDate: theatrical?.date?.slice(0, 10) || movie?.release_date || '',
    certification,
  };
}

export function moviePrimaryDate(movie, region) {
  // Lists from TMDB only carry the main release date, which is enough for cards.
  if (region) {
    const regional = movie?.release_dates?.results?.find((entry) => entry.iso_3166_1 === region);
    if (regional) {
      const dates = regional.release_dates || [];
      const theatrical = dates.find((entry) => entry.type === 2 || entry.type === 3);
      if (theatrical?.release_date) return theatrical.release_date.slice(0, 10);
    }
  }
  return movie?.release_date || '';
}

export function certificationFor(movie, region) {
  return movieReleaseInfo(movie, region).certification;
}

export function movieStatus(status) {
  const labels = {
    Rumored: 'Rumoured',
    Planned: 'Planned',
    In_Production: 'In production',
    Post_Production: 'Post-production',
    Released: 'Released',
    Canceled: 'Cancelled',
  };
  return labels[status] || status || '—';
}

export function providersFor(movie, region) {
  const data = movie?.['watch/providers']?.results?.[region] || null;
  if (!data) return null;
  const groups = [
    { key: 'flatrate', label: 'Stream' },
    { key: 'free', label: 'Free' },
    { key: 'ads', label: 'Free with ads' },
    { key: 'rent', label: 'Rent' },
    { key: 'buy', label: 'Buy' },
  ]
    .map((group) => ({ ...group, providers: data[group.key] || [] }))
    .filter((group) => group.providers.length > 0);
  if (!groups.length) return null;
  return { groups, link: data.link, flatrate: data.flatrate || [] };
}

/* -------------------------- anime helpers -------------------------- */

export const ANIME_STATUS = {
  FINISHED: 'Finished',
  RELEASING: 'Currently airing',
  NOT_YET_RELEASED: 'Not yet released',
  CANCELLED: 'Cancelled',
  HIATUS: 'On hiatus',
};

export const ANIME_FORMATS = {
  TV: 'TV series',
  TV_SHORT: 'TV short',
  MOVIE: 'Movie',
  SPECIAL: 'Special',
  OVA: 'OVA',
  ONA: 'ONA',
  MUSIC: 'Music video',
  MANGA: 'Manga',
  NOVEL: 'Novel',
  ONE_SHOT: 'One shot',
};

export function animeStatus(status) {
  return ANIME_STATUS[status] || status || '—';
}

export function animeFormat(format) {
  return ANIME_FORMATS[format] || format || 'Anime';
}

export function formatFuzzyDate(date) {
  if (!date?.year) return 'TBA';
  if (!date.month) return String(date.year);
  const value = new Date(date.year, date.month - 1, date.day || 1, 12);
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: date.day ? 'numeric' : undefined,
  }).format(value);
}

export function currentAnimeSeason(date = new Date()) {
  const month = date.getMonth() + 1;
  let season = 'WINTER';
  if (month >= 4 && month <= 6) season = 'SPRING';
  else if (month >= 7 && month <= 9) season = 'SUMMER';
  else if (month >= 10) season = 'FALL';
  return { season, year: date.getFullYear() };
}

export function seasonLabel(season, year) {
  const names = { WINTER: 'Winter', SPRING: 'Spring', SUMMER: 'Summer', FALL: 'Fall' };
  return `${names[season] || 'Season'} ${year || ''}`.trim();
}

export function stripHtml(input = '') {
  if (!input) return '';
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(String(input), 'text/html');
    return (doc.body.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  }
  return String(input).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function normalizeAnimeDescription(input = '') {
  return stripHtml(input)
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^Advertisement\s*/i, '')
    .trim();
}

export function isYouTubeTrailer(trailer) {
  return trailer?.site === 'YouTube' && trailer?.id;
}

export function externalLinkHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
