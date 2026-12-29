# ReelHint

**Know what to watch before you press play.**

ReelHint is a free movie release calendar and anime airing schedule that updates itself from live data sources. No accounts, no manual edits, no fake placeholder titles.

- **Movies:** release dates, certification, runtime, cast, trailers, regional release dates, and official where-to-watch listings from [TMDB](https://www.themoviedb.org/) (with JustWatch data via TMDB).
- **Anime:** trending, currently airing, popular, upcoming, and seasonal titles from [AniList](https://anilist.co/), with every air time converted to the visitor's local timezone, live countdowns, and a rolling 7-day airing schedule.
- **Region-aware:** a region picker (defaulting from the browser locale) controls movie release dates and streaming availability.
- **Real data only:** when a source is unreachable the site shows an honest error with a retry button — never invented titles, dates, or ratings. IMDb / Rotten Tomatoes / Metacritic ratings are marked "coming soon" on detail pages.

## Tech stack

- [Vite](https://vite.dev/) + [React 19](https://react.dev/) + [React Router 7](https://reactrouter.com/)
- Hand-written CSS (dark cinema theme, responsive down to small phones)
- Netlify Function (`netlify/functions/tmdb.mjs`) proxying TMDB so the API token never ships to the browser
- Netlify Forms for the contact page
- Static SPA deployed on Netlify

## Local development

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
cp .env.example .env   # then add your TMDB credentials to .env
npm run dev
```

Open the printed URL (default `http://localhost:5173`). The Vite dev server runs the real Netlify function locally at `/.netlify/functions/tmdb`, so no Netlify CLI is needed for day-to-day work.

```bash
npm run build     # production build into dist/
npm run preview   # preview the production build
```

## Environment variables

| Variable | Required | Where | Purpose |
| --- | --- | --- | --- |
| `TMDB_READ_TOKEN` | Yes (or `TMDB_API_KEY`) | `.env` locally, Netlify site env in production | TMDB v4 API Read Access Token. Used only server-side. |
| `TMDB_API_KEY` | Alternative | same | TMDB v3 key, used if no read token is set. |
| `VITE_ADSTERRA_*` | Optional | build environment | Real ad unit keys (banner, leaderboard, native, social bar, popunder). Slots render nothing until keys are set — no placeholders or consent popups. |

Only variables prefixed with `VITE_` are exposed to the browser. Never prefix the TMDB token with `VITE_`.

## Deploying to Netlify

1. Push this repository to GitHub.
2. In Netlify: **Add new site → Import an existing project**, pick the repo. Build command `npm run build`, publish directory `dist` (already in `netlify.toml`).
3. Add the `TMDB_READ_TOKEN` environment variable under **Site configuration → Environment variables** (scope: builds and functions).
4. Deploy. `netlify.toml` rewrites all routes to `index.html` for client-side routing and sets Node 22.

Or from the CLI:

```bash
npx netlify-cli login
npx netlify-cli init            # link/create the site
npx netlify-cli env:set TMDB_READ_TOKEN "<your token>"
npx netlify-cli deploy --build --prod
```

### Adding ads later

Set the relevant `VITE_ADSTERRA_*` variables in Netlify's environment and redeploy. Ads appear only on slots whose keys are configured. Real publisher details can be added to `public/ads.txt` (replace the placeholder comments) once your ad network provides an authorized-seller line.

## Project structure

```
netlify/functions/tmdb.mjs   TMDB proxy (allow-listed read-only endpoints, server-side token)
public/                      static assets, Netlify Forms detection file, ads.txt, robots.txt
src/
  App.jsx                    routes and layout
  components/                header, footer, hero, cards, rails, ad slot, trailer modal, states
  context/                   region state (localStorage)
  lib/                       TMDB + AniList API clients, formatting, regions, ads config, hooks
  pages/                     Home, Movies, Anime, Schedule, Search, MovieDetail, AnimeDetail,
                             About, Privacy, Terms, Contact, NotFound
  styles/                    modular CSS imported by src/styles.css
```

## Data sources & attribution

- This product uses the TMDB API but is not endorsed or certified by TMDB. Movie images and streaming availability data are provided by TMDB and JustWatch.
- Anime data and images are provided by AniList.
- Trailers are embedded from YouTube via `youtube-nocookie.com`.
- ReelHint is an independent guide and is not affiliated with IMDb, Rotten Tomatoes, Metacritic, TMDB, AniList, or any streaming provider.

Theatrical dates are region-level and not cinema-specific showtimes. Anime air times come from AniList and can shift at short notice; the schedule refreshes automatically.
