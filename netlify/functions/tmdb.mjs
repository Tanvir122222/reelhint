// Server-side TMDB proxy. Keeps the TMDB token on Netlify and out of the browser.
// Only a small allow-list of read-only endpoints is exposed.

const ALLOWED_PATHS = [
  /^\/configuration$/,
  /^\/genre\/movie\/list$/,
  /^\/trending\/movie\/(day|week)$/,
  /^\/movie\/(now_playing|upcoming|popular|top_rated)$/,
  /^\/movie\/\d+$/,
  /^\/discover\/movie$/,
  /^\/search\/movie$/,
];

const ALLOWED_PARAMS = new Set([
  'region',
  'page',
  'language',
  'query',
  'include_adult',
  'primary_release_year',
  'with_genres',
  'sort_by',
  'vote_count.gte',
  'primary_release_date.gte',
  'primary_release_date.lte',
  'with_release_type',
  'with_original_language',
  'release_date.gte',
  'release_date.lte',
  'append_to_response',
  'watch_region',
]);

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

export default async (req) => {
  const token = process.env.TMDB_READ_TOKEN;
  const apiKey = process.env.TMDB_API_KEY;

  if (!token && !apiKey) {
    return json(
      { error: 'Movie data is not configured yet. Add TMDB_READ_TOKEN to the site environment.' },
      503,
    );
  }

  const requestUrl = new URL(req.url);
  const path = requestUrl.searchParams.get('path') || '';

  if (!ALLOWED_PATHS.some((pattern) => pattern.test(path))) {
    return json({ error: 'That movie data endpoint is not supported.' }, 400);
  }

  const target = new URL(`https://api.themoviedb.org/3${path}`);
  for (const [key, value] of requestUrl.searchParams.entries()) {
    if (key !== 'path' && ALLOWED_PARAMS.has(key)) target.searchParams.set(key, value);
  }
  if (!target.searchParams.has('language')) target.searchParams.set('language', 'en-US');
  if (!token && apiKey) target.searchParams.set('api_key', apiKey);

  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const upstream = await fetch(target, {
      headers,
      signal: AbortSignal.timeout(12000),
    });
    const body = await upstream.text();

    if (!upstream.ok) {
      let message = 'Movie data is temporarily unavailable. Please try again.';
      if (upstream.status === 404) {
        message = 'We could not find that movie.';
      } else {
        try {
          const parsed = JSON.parse(body);
          if (upstream.status === 429) {
            message = 'Movie data is getting a lot of requests right now. Please try again shortly.';
          } else if (parsed.status_message) {
            message = parsed.status_message;
          }
        } catch {
          // Keep the generic message when the upstream body is not JSON.
        }
      }
      const status = upstream.status === 429 ? 429 : upstream.status === 404 ? 404 : 502;
      return json({ error: message }, status);
    }

    // Let Netlify's CDN absorb repeat traffic; data still refreshes every few minutes.
    const cacheControl =
      path.startsWith('/movie/') && /^\/movie\/\d+$/.test(path)
        ? 'public, max-age=300, s-maxage=1800, stale-while-revalidate=3600'
        : 'public, max-age=120, s-maxage=300, stale-while-revalidate=600';

    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': cacheControl,
      },
    });
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    return json(
      {
        error: timedOut
          ? 'Movie data took too long to respond. Please try again.'
          : 'Could not reach the movie database. Please try again.',
      },
      502,
    );
  }
};
