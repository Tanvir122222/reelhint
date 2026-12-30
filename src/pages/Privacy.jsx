import { Link } from 'react-router-dom';
import PageAds from '../components/PageAds.jsx';
import { useDocumentTitle } from '../lib/hooks.js';

const UPDATED = 'December 28, 2026';

export default function Privacy() {
  useDocumentTitle('Privacy policy');

  return (
    <div className="page-shell">
      <div className="container prose-container legal-container">
        <header className="page-header prose-header">
          <div>
            <span className="eyebrow">Legal</span>
            <h1>Privacy policy</h1>
            <p>Last updated: {UPDATED}</p>
          </div>
        </header>

        <article className="legal-body">
          <section>
            <h2>1. Who we are</h2>
            <p>
              ReelHint (&ldquo;ReelHint,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) is a
              free movie release and anime schedule guide available through this website. This policy explains
              what information is collected when you use ReelHint, why it is collected, and the choices you
              have. You can reach us through our <Link to="/contact">contact page</Link>.
            </p>
          </section>

          <section>
            <h2>2. Information we collect</h2>
            <p>
              <strong>We do not require an account, and we do not ask for your name, address, or precise
              location to browse ReelHint.</strong>
            </p>
            <ul>
              <li>
                <strong>Stored on your device:</strong> your selected movie region is saved in your
                browser&apos;s local storage so the site remembers it. This information stays on your device
                and is not sent to us.
              </li>
              <li>
                <strong>Contact form:</strong> if you send us a message, we receive the name, email address,
                and message you provide, along with basic technical details attached to the submission.
              </li>
              <li>
                <strong>Server logs:</strong> our hosting provider (Netlify) processes standard technical
                information such as IP address, browser type, device type, requested pages, referring pages,
                and timestamps to deliver the site, keep it secure, and diagnose problems.
              </li>
              <li>
                <strong>Advertising data:</strong> ReelHint is supported by advertising. Our advertising
                partner and its partners may collect information through cookies, web beacons, and similar
                technologies as described below.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Cookies, local storage, and advertising</h2>
            <p>
              We use a small amount of local storage to remember your selected movie region. This is
              essential to how ReelHint works and contains no personal information.
            </p>
            <p>
              ReelHint is free to use and supported by advertising. When ads are enabled, our advertising
              partner Adsterra may load scripts and use cookies, web beacons, IP address, device and browser
              information, and approximate location to display and measure advertisements, limit repeat
              impressions, detect fraud, and personalize ads where permitted. Adsterra&apos;s handling of
              information is governed by its own privacy policy, available at{' '}
              <a href="https://adsterra.com/privacy-policy/" target="_blank" rel="noopener noreferrer">
                adsterra.com/privacy-policy
              </a>
              . We do not control the cookies or technologies used by Adsterra or its partners.
            </p>
            <p>
              You can block or delete cookies at any time in your browser settings, use a private browsing
              window, or use your browser&apos;s tracking-protection features. Blocking advertising cookies
              will not prevent you from using ReelHint.
            </p>
          </section>

          <section>
            <h2>4. Third-party services</h2>
            <p>ReelHint relies on the following services to provide real data and run the site:</p>
            <ul>
              <li>
                <strong>TMDB</strong> — movie titles, descriptions, images, release dates, and regional
                release information. Movie requests are sent from our server, not from your browser directly
                to TMDB.
              </li>
              <li>
                <strong>AniList</strong> — anime titles, descriptions, covers, airing schedules, and official
                streaming links. Your browser requests anime data directly from AniList, which receives
                standard technical request information such as your IP address.
              </li>
              <li>
                <strong>YouTube (Google)</strong> — trailers are embedded from youtube-nocookie.com. The
                trailer player loads only when you open a trailer, and Google may receive technical data when
                you play it.
              </li>
              <li>
                <strong>Google Fonts</strong> — web fonts are loaded from Google&apos;s font service, which
                receives standard request information such as your IP address.
              </li>
              <li>
                <strong>Netlify</strong> — hosting, content delivery, serverless functions, and contact form
                processing.
              </li>
              <li>
                <strong>Adsterra</strong> — advertising partner, which may serve ads and use cookies as
                described above.
              </li>
            </ul>
            <p>
              Links to other websites (for example, streaming services or AniList) are governed by those
              websites&apos; own privacy policies. We are not responsible for their practices.
            </p>
          </section>

          <section>
            <h2>5. How we use information</h2>
            <ul>
              <li>To operate, maintain, secure, and improve ReelHint.</li>
              <li>To respond to messages you send through the contact form.</li>
              <li>To remember your region.</li>
              <li>To display and measure advertising on the site.</li>
              <li>To comply with legal obligations and enforce our terms.</li>
            </ul>
            <p>
              <strong>We do not sell your personal information.</strong> We do not use your information for
              automated decision-making that produces legal or similarly significant effects.
            </p>
          </section>

          <section>
            <h2>6. When information is shared</h2>
            <p>Information may be shared only:</p>
            <ul>
              <li>with service providers listed above that help us run the site;</li>
              <li>with our advertising partner and its partners in connection with serving and measuring ads;</li>
              <li>when required by law, legal process, or to protect the rights, safety, and security of ReelHint or others;</li>
              <li>in connection with a merger, acquisition, or sale of assets, subject to appropriate safeguards.</li>
            </ul>
          </section>

          <section>
            <h2>7. Data retention</h2>
            <p>
              Contact form messages are kept for as long as needed to respond and handle any follow-up, then
              deleted or archived securely. Hosting logs are retained according to Netlify&apos;s standard
              policies. Your region choice remains in your browser until you clear your browser storage.
            </p>
          </section>

          <section>
            <h2>8. Your rights and choices</h2>
            <p>
              Depending on where you live, you may have the right to access, correct, delete, or receive a
              copy of personal information we hold about you; to object to or restrict certain processing; to
              withdraw consent; and to lodge a complaint with your local data protection authority. You can
              exercise these rights by contacting us through the <Link to="/contact">contact page</Link>.
            </p>
            <p>
              You can control or delete advertising cookies through your browser or device settings at any
              time. We will not discriminate against you for exercising your privacy rights.
            </p>
          </section>

          <section>
            <h2>9. Children&apos;s privacy</h2>
            <p>
              ReelHint is not directed at children under 13 (or the minimum age required in your jurisdiction),
              and we do not knowingly collect personal information from children. If you believe a child has
              sent us personal information, please contact us and we will delete it.
            </p>
          </section>

          <section>
            <h2>10. International transfers</h2>
            <p>
              ReelHint and the service providers listed above may process information in countries other than
              your own, including the United States. Where required, we rely on appropriate safeguards for
              such transfers.
            </p>
          </section>

          <section>
            <h2>11. Changes to this policy</h2>
            <p>
              We may update this policy as ReelHint evolves — for example, when ratings or new advertising
              formats go live. When we do, we will update the &ldquo;Last updated&rdquo; date above. Material
              changes will be highlighted on the site where appropriate.
            </p>
          </section>

          <section>
            <h2>12. Contact</h2>
            <p>
              Questions about this policy or your information? Use our <Link to="/contact">contact form</Link>{' '}
              and mention &ldquo;privacy&rdquo; in your message.
            </p>
          </section>
        </article>

        <PageAds />
      </div>
    </div>
  );
}
