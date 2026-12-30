const TMDB_FUNCTION = '/.netlify/functions/tmdb';
const ANILIST_ENDPOINT = 'https://graphql.anilist.co';

const TTL = {
  list: 5 * 60 * 1000,
  schedule: 3 * 60 * 1000,
  detail: 15 * 60 * 1000,
};

// Small in-memory cache with in-flight request de-duplication.
const cache = new Map();

function remember(key, ttlMs, loader) {
  const now = Date.now();
  const existing = cache.get(key);
  if (existing && existing.expires > now) return existing.promise;

  const promise = loader().catch((error) => {
    cache.delete(key);
    throw error;
  });
  cache.set(key, { promise, expires: now + ttlMs });
  return promise;
}

/* ------------------------------------------------------------------ */
/* TMDB (through the Netlify Function proxy)                           */
/* ------------------------------------------------------------------ */

async function tmdbGet(path, params = {}, ttlMs = TTL.list) {
  const cleanParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') cleanParams[key] = String(value);
  }
  const key = `tmdb:${path}:${JSON.stringify(cleanParams)}`;

  return remember(key, ttlMs, async () => {
    const query = new URLSearchParams({ path, ...cleanParams });
    let response;
    try {
      response = await fetch(`${TMDB_FUNCTION}?${query.toString()}`, {
        headers: { Accept: 'application/json' },
      });
    } catch {
      throw new Error('Could not reach ReelHint’s movie service. Check your connection and try again.');
    }

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(payload?.error || 'Movie data is temporarily unavailable. Please try again.');
    }
    return payload;
  });
}

export function getMovieGenres() {
  return tmdbGet('/genre/movie/list', {}, TTL.detail).then((data) => data.genres || []);
}

export function getTrendingMovies(window = 'week') {
  return tmdbGet(`/trending/movie/${window}`, {}, TTL.list).then((data) => data.results || []);
}

export function getNowPlayingMovies(region) {
  return tmdbGet('/movie/now_playing', { region, page: 1 }, TTL.list).then((data) => data.results || []);
}

export function getUpcomingMovies(region) {
  return tmdbGet('/movie/upcoming', { region, page: 1 }, TTL.list).then((data) => data.results || []);
}

/**
 * Upcoming theatrical releases via TMDB Discover.
 *
 * Filters are `primary_release_date` (when the movie first opens anywhere) so
 * they describe the window TMDB actually filters on; `primary_release_date`
 * sorting + `region` makes TMDB return that region's theatrical date as
 * `release_date` whenever its release announcements include it. Results are
 * ordered chronologically for the calendar.
 */
export async function getUpcomingMovieCalendar({ region, from, to, pages = 1 } = {}) {
  const params = {
    sort_by: 'popularity.desc',
    with_release_type: '2|3',
    'primary_release_date.gte': from,
    'primary_release_date.lte': to,
  };
  if (region) params.region = region;

  const pageNumbers = Array.from({ length: Math.max(1, pages) }, (_, index) => index + 1);
  const responses = await Promise.all(
    pageNumbers.map((page) => tmdbGet('/discover/movie', { ...params, page }, TTL.schedule)),
  );

  const seen = new Set();
  const movies = [];
  for (const response of responses) {
    for (const movie of response.results || []) {
      if (!movie?.id || seen.has(movie.id)) continue;
      seen.add(movie.id);
      movies.push(movie);
    }
  }

  return {
    movies: movies
      .filter((movie) => (movie.release_date || '') >= from)
      .sort((a, b) => (a.release_date || '').localeCompare(b.release_date || '')),
    total: responses[0]?.total_results ?? 0,
    pages: responses[0]?.total_pages ?? 0,
    pool: movies.length,
  };
}

const pad2 = (value) => String(value).padStart(2, '0');
const toDateKey = (value) =>
  value instanceof Date
    ? `${value.getFullYear()}-${pad2(value.getMonth() + 1)}-${pad2(value.getDate())}`
    : String(value).slice(0, 10);
const monthStart = (date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-01`;
const monthEnd = (date) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate())}`;

/** Formats a Date as a local YYYY-MM-DD key. */
export function dateKey(date) {
  return toDateKey(date);
}

/** Theatrical releases between two dates (Date or YYYY-MM-DD), sorted by date. */
export function getMovieReleasesInRange(region, startDate, endDate, pages = 1) {
  return getUpcomingMovieCalendar({ region, from: toDateKey(startDate), to: toDateKey(endDate), pages });
}

/**
 * Lists theatrical releases in the calendar months starting at `fromDate`.
 * Each month is fetched for its full range; `months` controls how many.
 */
export function getMovieReleasesByMonth(region, fromDate, months = 1, pages = 1) {
  const requested = Array.from({ length: months }, (_, index) => {
    const monthDate = new Date(fromDate.getFullYear(), fromDate.getMonth() + index, 1);
    const lastDay = monthEnd(monthDate);
    const start = index === 0 ? toDateKey(fromDate) : monthStart(monthDate);
    const end = lastDay;
    return { key: `${monthDate.getFullYear()}-${pad2(monthDate.getMonth() + 1)}`, monthDate, start, end };
  });

  return Promise.all(
    requested.map(async (month) => {
      const result = await getUpcomingMovieCalendar({ region, from: month.start, to: month.end, pages });
      return {
        ...month,
        ...result,
        movies: result.movies.filter((movie) => (movie.release_date || '') >= month.start),
      };
    }),
  );
}

export function getPopularMovies(region) {
  return tmdbGet('/movie/popular', { region, page: 1 }, TTL.list).then((data) => data.results || []);
}

export function searchMovies(query, region) {
  return tmdbGet('/search/movie', { query, region, include_adult: 'false', page: 1 }, TTL.list).then(
    (data) => data.results || [],
  );
}

export function getMovieDetails(id) {
  if (!/^\d+$/.test(String(id ?? ''))) {
    return Promise.reject(new Error('We could not find that movie.'));
  }
  return tmdbGet(
    `/movie/${id}`,
    {
      append_to_response: 'videos,credits,watch/providers,release_dates,recommendations,external_ids',
    },
    TTL.detail,
  );
}

/* ------------------------------------------------------------------ */
/* AniList (public, keyless GraphQL API)                               */
/* ------------------------------------------------------------------ */

const ANIME_CARD_FIELDS = `
  id
  type
  isAdult
  title { romaji english native userPreferred }
  coverImage { extraLarge large color }
  format
  status
  episodes
  season
  seasonYear
  genres
  startDate { year month day }
  nextAiringEpisode { episode airingAt }
`;

const QUERY_TRENDING = `
  query {
    Page(page: 1, perPage: 24) {
      media(type: ANIME, isAdult: false, sort: [TRENDING_DESC]) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

const QUERY_AIRING = `
  query {
    Page(page: 1, perPage: 24) {
      media(type: ANIME, isAdult: false, status: RELEASING, sort: [POPULARITY_DESC]) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

const QUERY_POPULAR = `
  query {
    Page(page: 1, perPage: 24) {
      media(type: ANIME, isAdult: false, sort: [POPULARITY_DESC]) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

const QUERY_UPCOMING = `
  query {
    Page(page: 1, perPage: 24) {
      media(type: ANIME, isAdult: false, status: NOT_YET_RELEASED, sort: [POPULARITY_DESC]) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

const QUERY_SEASON = `
  query ($season: MediaSeason!, $seasonYear: Int!) {
    Page(page: 1, perPage: 24) {
      media(type: ANIME, isAdult: false, season: $season, seasonYear: $seasonYear, sort: [POPULARITY_DESC]) {
        ${ANIME_CARD_FIELDS}
      }
    }
  }
`;

const QUERY_SEARCH = `
  query ($search: String!) {
    Page(page: 1, perPage: 24) {
      media(type: ANIME, isAdult: false, search: $search, sort: [SEARCH_MATCH]) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

const QUERY_SCHEDULE = `
  query ($from: Int!, $to: Int!, $page: Int!) {
    Page(page: $page, perPage: 50) {
      pageInfo { hasNextPage }
      airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) {
        id
        episode
        airingAt
        media { ${ANIME_CARD_FIELDS} }
      }
    }
  }
`;

const QUERY_DETAIL = `
  query ($id: Int!) {
    Media(id: $id, type: ANIME) {
      id
      type
      isAdult
      title { romaji english native userPreferred }
      description(asHtml: false)
      bannerImage
      coverImage { extraLarge large color }
      format
      status
      episodes
      duration
      season
      seasonYear
      genres
      source
      startDate { year month day }
      endDate { year month day }
      nextAiringEpisode { episode airingAt timeUntilAiring }
      airingSchedule(perPage: 25, notYetAired: true) {
        nodes { id episode airingAt timeUntilAiring }
      }
      studios(isMain: true) { nodes { id name } }
      trailer { id site thumbnail }
      siteUrl
      externalLinks { id site url type }
      recommendations(perPage: 12, sort: RATING_DESC) {
        nodes { mediaRecommendation { ${ANIME_CARD_FIELDS} } }
      }
      relations {
        edges { relationType node { ${ANIME_CARD_FIELDS} } }
      }
    }
  }
`;

async function anilistRequest(query, variables = {}, ttlMs = TTL.list, cacheSuffix = '') {
  const key = `anilist:${cacheSuffix || query}:${JSON.stringify(variables)}`;

  return remember(key, ttlMs, async () => {
    let response;
    try {
      response = await fetch(ANILIST_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ query, variables }),
      });
    } catch {
      throw new Error('Could not reach the anime schedule service. Check your connection and try again.');
    }

    const payload = await response.json().catch(() => null);
    if (!response.ok || payload?.errors?.length) {
      if (response.status === 429) {
        throw new Error('The anime schedule service is busy right now. Please try again in a minute.');
      }
      if (response.status === 404) {
        throw new Error('We could not find that anime.');
      }
      throw new Error(payload?.errors?.[0]?.message || 'Anime data is temporarily unavailable. Please try again.');
    }
    return payload.data;
  });
}

export function getTrendingAnime() {
  return anilistRequest(QUERY_TRENDING, {}, TTL.list, 'trending').then((data) => data.Page.media || []);
}

export function getAiringAnime() {
  return anilistRequest(QUERY_AIRING, {}, TTL.list, 'airing').then((data) => data.Page.media || []);
}

export function getPopularAnime() {
  return anilistRequest(QUERY_POPULAR, {}, TTL.list, 'popular').then((data) => data.Page.media || []);
}

export function getUpcomingAnime() {
  return anilistRequest(QUERY_UPCOMING, {}, TTL.list, 'upcoming').then((data) => data.Page.media || []);
}

export function getSeasonAnime(season, seasonYear) {
  return anilistRequest(QUERY_SEASON, { season, seasonYear }, TTL.list, 'season').then((data) => {
    // A new season can be sparse at first; fill the rail with popular titles from the same year if needed.
    return data.Page.media || [];
  });
}

export function searchAnime(query) {
  return anilistRequest(QUERY_SEARCH, { search: query }, TTL.list).then((data) => data.Page.media || []);
}

export function getAnimeDetails(id) {
  const numericId = Number(id);
  if (!/^\d+$/.test(String(id ?? '')) || !Number.isSafeInteger(numericId) || numericId <= 0) {
    return Promise.reject(new Error('We could not find that anime.'));
  }
  // Cached for a few minutes so the page's background refresh picks up newly
  // published episodes without re-querying AniList on every visit.
  return anilistRequest(QUERY_DETAIL, { id: numericId }, TTL.list, 'detail').then((data) => {
    if (!data.Media || data.Media.isAdult) throw new Error('We could not find that anime.');
    return data.Media;
  });
}

/**
 * Fetch anime episodes airing between two Unix timestamps (seconds).
 * AniList returns at most 50 schedules per page, so we follow pages until
 * we have enough or the window is exhausted (capped for safety).
 */
export function getAiringSchedule(fromSeconds, toSeconds, maxPages = 4) {
  const key = `schedule:${fromSeconds}:${toSeconds}:${maxPages}`;

  return remember(key, TTL.schedule, async () => {
    const episodes = [];
    let page = 1;
    let hasNext = true;

    while (hasNext && page <= maxPages) {
      const data = await anilistRequest(
        QUERY_SCHEDULE,
        { from: fromSeconds, to: toSeconds, page },
        TTL.schedule,
      );
      const schedules = data.Page.airingSchedules || [];
      for (const slot of schedules) {
        if (slot?.media && !slot.media.isAdult) {
          episodes.push({
            id: slot.id,
            episode: slot.episode,
            airingAt: slot.airingAt,
            media: slot.media,
          });
        }
      }
      hasNext = Boolean(data.Page.pageInfo?.hasNextPage) && schedules.length > 0;
      page += 1;
    }

    return episodes.sort((a, b) => a.airingAt - b.airingAt);
  });
}

/** Next episodes airing in the next `hours` hours. */
export function getNextEpisodes(hours = 48) {
  const now = Math.floor(Date.now() / 1000);
  return getAiringSchedule(now - 1, now + hours * 3600, 1);
}
