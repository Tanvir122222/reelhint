import { Link } from 'react-router-dom';
import PageAds from '../components/PageAds.jsx';
import { useDocumentTitle } from '../lib/hooks.js';

const UPDATED = 'December 28, 2026';

export default function Terms() {
  useDocumentTitle('Terms of use');

  return (
    <div className="page-shell">
      <div className="container prose-container legal-container">
        <header className="page-header prose-header">
          <div>
            <span className="eyebrow">Legal</span>
            <h1>Terms of use</h1>
            <p>Last updated: {UPDATED}</p>
          </div>
        </header>

        <article className="legal-body">
          <section>
            <h2>1. Acceptance of these terms</h2>
            <p>
              By accessing or using ReelHint (the &ldquo;Site&rdquo;), you agree to these Terms of Use. If you
              do not agree, please do not use the Site. If you use the Site on behalf of an organization, you
              confirm that you have authority to accept these terms for that organization.
            </p>
          </section>

          <section>
            <h2>2. What ReelHint is</h2>
            <p>
              ReelHint is a free, informational guide to movie release dates, anime airing schedules, and
              official where-to-watch listings. Data is retrieved from third-party sources — including TMDB,
              AniList, and JustWatch via TMDB — and is displayed as-is. ReelHint is not a streaming service,
              ticket seller, or cinema, and it does not host or provide access to movies, anime episodes, or
              other copyrighted content.
            </p>
          </section>

          <section>
            <h2>3. Data accuracy and availability</h2>
            <p>
              We work hard to show real, current data, but release dates, air times, streaming availability,
              certifications, and episode counts are set by third parties and can change or contain errors.
              Anime air times are converted to your local timezone and may be affected by daylight-saving
              changes or last-minute broadcaster updates. Theatrical dates are region-level and are not
              cinema-specific showtimes.
            </p>
            <p>
              The Site is provided &ldquo;as is&rdquo; and &ldquo;as available.&rdquo; We do not guarantee
              uninterrupted availability or that any listing is complete, accurate, or current. Always confirm
              important details — such as tickets, showtimes, or streaming rights — with the official source.
            </p>
          </section>

          <section>
            <h2>4. Third-party content and links</h2>
            <p>
              The Site displays data, images, and links from third parties, including trailers embedded from
              YouTube, streaming links from AniList, and watch-provider links from JustWatch. Those services
              have their own terms and privacy policies, and we are not responsible for their content,
              availability, or practices. ReelHint is not affiliated with or endorsed by IMDb, Rotten Tomatoes,
              Metacritic, TMDB, AniList, JustWatch, or any streaming provider.
            </p>
            <p>
              This product uses the TMDB API but is not endorsed or certified by TMDB.
            </p>
          </section>

          <section>
            <h2>5. Advertising</h2>
            <p>
              ReelHint is supported by advertising. Ads are provided by third-party advertising partners such
              as Adsterra, which may use cookies and similar technologies as described in our{' '}
              <Link to="/privacy">Privacy Policy</Link>. We are not responsible for the products, services, or claims in
              third-party advertisements. Any dealings you have with advertisers are solely between you and
              them. See our <Link to="/privacy">Privacy Policy</Link> for how advertising data is handled.
            </p>
          </section>

          <section>
            <h2>6. Acceptable use</h2>
            <p>You agree not to:</p>
            <ul>
              <li>use the Site in any way that violates applicable law or infringes the rights of others;</li>
              <li>scrape, crawl, or systematically extract data from the Site or its underlying APIs, or bypass rate limits or technical protections;</li>
              <li>interfere with or disrupt the Site, its servers, or its security features;</li>
              <li>misrepresent your identity when submitting a contact form;</li>
              <li>use the Site to transmit malware, spam, or harmful code.</li>
            </ul>
          </section>

          <section>
            <h2>7. Intellectual property</h2>
            <p>
              The ReelHint name, logo, design, and original text are protected by applicable intellectual
              property laws. Movie images, posters, trailers, and metadata belong to their respective owners
              and are provided through TMDB. Anime images and data belong to their respective owners and are
              provided through AniList. You may not copy or redistribute the Site&apos;s content except as
              permitted by law or with our written permission.
            </p>
          </section>

          <section>
            <h2>8. Disclaimers and limitation of liability</h2>
            <p>
              To the fullest extent permitted by law, ReelHint and its operator are not liable for any
              indirect, incidental, special, consequential, or punitive damages, or for any loss arising from
              your use of or reliance on the Site, including missed releases, incorrect showtimes, or
              unavailable streams. Nothing in these terms limits liability that cannot be limited under
              applicable law, and you keep any mandatory rights you have as a consumer.
            </p>
          </section>

          <section>
            <h2>9. Changes to the Site or these terms</h2>
            <p>
              We may add, change, or remove features (including ratings, advertising formats, or data
              sources) at any time. We may also update these terms; the &ldquo;Last updated&rdquo; date will
              reflect the latest revision. Continued use of the Site after changes take effect means you
              accept the updated terms.
            </p>
          </section>

          <section>
            <h2>10. Contact</h2>
            <p>
              Questions about these terms? Reach us through the <Link to="/contact">contact page</Link>.
            </p>
          </section>
        </article>

        <PageAds />
      </div>
    </div>
  );
}
