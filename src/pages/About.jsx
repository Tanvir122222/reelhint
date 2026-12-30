import { Link } from 'react-router-dom';
import {
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconClock,
  IconInfo,
  IconSparkles,
} from '../components/Icons.jsx';
import PageAds from '../components/PageAds.jsx';
import { useDocumentTitle } from '../lib/hooks.js';

export default function About() {
  useDocumentTitle('About & data sources');

  return (
    <div className="page-shell">
      <div className="container prose-container">
        <header className="page-header prose-header">
          <div>
            <span className="eyebrow">
              <IconInfo size={15} /> About ReelHint
            </span>
            <h1>
              Real data. Real times. <span className="grad-text">Zero guesswork.</span>
            </h1>
            <p>
              ReelHint is a free guide to what&apos;s in theatres and what&apos;s airing next. Every release
              date, air time, and streaming link comes from a live data source — never typed in by hand, never
              simulated.
            </p>
          </div>
        </header>

        <section className="prose-section" aria-labelledby="why-title">
          <h2 id="why-title">Why ReelHint exists</h2>
          <p>
            Keeping up with releases shouldn&apos;t mean juggling five apps, three timezone converters, and a
            notes file of &ldquo;wait, when does that come out?&rdquo; ReelHint puts movie release calendars and
            anime airing schedules on one clean page, in your local timezone, and updates them automatically.
          </p>
          <p>
            There&apos;s no account to create and nothing to configure. Tell us your region once and ReelHint
            remembers it on your device so movie dates and streaming options match where you are.
          </p>
        </section>

        <section className="prose-section" aria-labelledby="live-title">
          <span className="eyebrow">Live today</span>
          <h2 id="live-title">What&apos;s real and live right now</h2>
          <div className="feature-grid">
            <article className="feature-card">
              <span className="feature-icon">
                <IconCalendar size={22} />
              </span>
              <h3>Movie release calendar</h3>
              <p>
                In-theatre and upcoming movies from TMDB, tailored to your region. Open any title for
                region-level release dates, certification, runtime, cast, trailers, and recommendations.
              </p>
              <span className="feature-source">Source: TMDB</span>
            </article>

            <article className="feature-card">
              <span className="feature-icon is-anime">
                <IconClock size={22} />
              </span>
              <h3>Anime airing schedule</h3>
              <p>
                The next seven days of anime episodes from AniList, converted to your local timezone to the
                minute. Live countdowns tick on every schedule page, and data refreshes automatically.
              </p>
              <span className="feature-source">Source: AniList</span>
            </article>

            <article className="feature-card">
              <span className="feature-icon is-green">
                <IconCheck size={22} />
              </span>
              <h3>Official where-to-watch info</h3>
              <p>
                Streaming, rent, and buy options for your region via JustWatch data on TMDB, plus official
                streaming links listed on AniList. We never link to unofficial streams.
              </p>
              <span className="feature-source">Sources: JustWatch via TMDB, AniList</span>
            </article>
          </div>
        </section>

        <section className="prose-section" aria-labelledby="roadmap-title">
          <span className="eyebrow">
            <IconSparkles size={15} /> On the roadmap
          </span>
          <h2 id="roadmap-title">Ratings are coming next</h2>
          <p>
            IMDb, Rotten Tomatoes, and Metacritic scores are not live on ReelHint yet. We&apos;re integrating
            OMDb so those scores will be real published ratings, tied to each title&apos;s IMDb ID. You&apos;ll
            never see a placeholder number here.
          </p>
          <div className="roadmap-pills" aria-label="Planned rating sources">
            <span className="rating-badge is-imdb">IMDb ratings</span>
            <span className="rating-badge is-rt">Rotten Tomatoes</span>
            <span className="rating-badge is-mc">Metacritic</span>
          </div>
        </section>

        <section className="prose-section" aria-labelledby="honest-title">
          <h2 id="honest-title">How we keep the data honest</h2>
          <ul className="check-list">
            <li>
              <IconCheck size={17} />
              <span>
                <strong>No fake fallback data.</strong> If TMDB or AniList is unreachable, you&apos;ll see an
                honest error with a retry button — not invented titles or made-up times.
              </span>
            </li>
            <li>
              <IconCheck size={17} />
              <span>
                <strong>Server-side movie requests.</strong> ReelHint&apos;s TMDB token lives in a Netlify
                Function, so it never ships to your browser.
              </span>
            </li>
            <li>
              <IconCheck size={17} />
              <span>
                <strong>Short cache windows.</strong> Lists refresh every few minutes and schedules
                auto-refresh in the background, so data stays current without hammering the sources.
              </span>
            </li>
            <li>
              <IconCheck size={17} />
              <span>
                <strong>Clear attribution.</strong> Movie data and images come from TMDB; anime data comes from
                AniList; streaming availability comes from JustWatch via TMDB.
              </span>
            </li>
          </ul>
        </section>

        <section className="prose-section" aria-labelledby="limits-title">
          <h2 id="limits-title">What ReelHint can&apos;t tell you (yet)</h2>
          <ul className="dot-list">
            <li>
              <strong>Exact cinema showtimes.</strong> Movie dates are region-level theatrical releases.
              Individual cinemas set their own screening times.
            </li>
            <li>
              <strong>Every streaming region.</strong> We cover a broad list of regions, but not all. If your
              country isn&apos;t listed, pick the closest supported region for a rough idea.
            </li>
            <li>
              <strong>Last-minute schedule changes.</strong> Anime air times come from AniList and can shift at
              short notice. The schedule refreshes automatically every few minutes.
            </li>
            <li>
              <strong>Ratings.</strong> IMDb, Rotten Tomatoes, and Metacritic scores are coming soon and are
              intentionally not shown until they&apos;re real.
            </li>
          </ul>
        </section>

        <section className="prose-cta">
          <div>
            <h2>Ready to plan your next watch?</h2>
            <p>See what&apos;s airing in the next seven days, or browse what&apos;s in theatres now.</p>
          </div>
          <div className="prose-cta-actions">
            <Link to="/schedule" className="btn btn-primary">
              <IconClock size={18} />
              Open the schedule
            </Link>
            <Link to="/movies" className="btn btn-ghost">
              Browse movies
              <IconArrowRight size={17} />
            </Link>
          </div>
        </section>

        <PageAds />
      </div>
    </div>
  );
}
