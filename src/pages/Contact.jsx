import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconCheck, IconMail } from '../components/Icons.jsx';
import PageAds from '../components/PageAds.jsx';
import { useDocumentTitle } from '../lib/hooks.js';

const IS_DEV = import.meta.env.DEV;

export default function Contact() {
  useDocumentTitle('Contact');
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error | dev
  const [error, setError] = useState('');

  const updateField = (field) => (event) => {
    setForm((previous) => ({ ...previous, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus('error');
      setError('Please fill in your name, email, and message.');
      return;
    }

    if (IS_DEV) {
      setStatus('dev');
      return;
    }

    setStatus('submitting');
    try {
      const body = new URLSearchParams({
        'form-name': 'contact',
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
        'bot-field': honeypot,
      }).toString();

      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });

      if (!response.ok) throw new Error('The form service did not accept the message.');
      setStatus('success');
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
      setError('Your message could not be sent right now. Please try again in a moment.');
    }
  };

  return (
    <div className="page-shell">
      <div className="container">
        <header className="page-header">
          <div>
            <span className="eyebrow">
              <IconMail size={15} /> Contact
            </span>
            <h1>
              Say hello. <span className="grad-text">We&apos;re listening.</span>
            </h1>
            <p>
              Spotted a wrong release date, a broken streaming link, or just want to share feedback? Send us a
              message and we&apos;ll get back to you as soon as we can.
            </p>
          </div>
        </header>

        <div className="contact-layout">
          <div className="contact-card">
            {status === 'success' ? (
              <div className="contact-success" role="status">
                <span className="success-ring" aria-hidden="true">
                  <IconCheck size={28} />
                </span>
                <h2>Message sent — thank you!</h2>
                <p>
                  We&apos;ve received your message and will reply to the email address you provided. For
                  privacy-related requests, mention &ldquo;privacy&rdquo; in any follow-up.
                </p>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setStatus('idle')}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                className="contact-form"
                name="contact"
                method="POST"
                data-netlify="true"
                netlify-honeypot="bot-field"
                onSubmit={handleSubmit}
                noValidate
              >
                <input type="hidden" name="form-name" value="contact" />
                <p className="hp-field" aria-hidden="true">
                  <label>
                    Don&apos;t fill this out if you&apos;re human:
                    <input
                      name="bot-field"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(event) => setHoneypot(event.target.value)}
                    />
                  </label>
                </p>

                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="contact-name">Your name</label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Alex Carter"
                      required
                      value={form.name}
                      onChange={updateField('name')}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="contact-email">Email address</label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="alex@example.com"
                      required
                      value={form.email}
                      onChange={updateField('email')}
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="6"
                    placeholder="Tell us what's on your mind…"
                    required
                    value={form.message}
                    onChange={updateField('message')}
                  />
                </div>

                {status === 'error' && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                {status === 'dev' && (
                  <p className="form-dev-note" role="status">
                    Local preview: nothing was sent. Contact submissions are delivered by Netlify Forms once
                    the site is deployed.
                  </p>
                )}

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={status === 'submitting'}>
                    {status === 'submitting' ? 'Sending…' : 'Send message'}
                  </button>
                  <span className="form-privacy">
                    We only use your details to reply. Read our <Link to="/privacy">privacy policy</Link>.
                  </span>
                </div>
              </form>
            )}
          </div>

          <aside className="contact-aside">
            <div className="info-card">
              <h2>Good reasons to write</h2>
              <ul className="contact-list">
                <li>
                  <strong>Data corrections</strong>
                  <span>Tell us the title, region, and what looks wrong.</span>
                </li>
                <li>
                  <strong>Broken links</strong>
                  <span>Share the page and we&apos;ll check the source.</span>
                </li>
                <li>
                  <strong>Partnerships &amp; advertising</strong>
                  <span>For advertising or sponsorship questions, include &ldquo;ads&rdquo; in your message.</span>
                </li>
                <li>
                  <strong>Privacy requests</strong>
                  <span>Ask for access, correction, or deletion of any message you sent us.</span>
                </li>
              </ul>
            </div>

            <div className="info-card info-card-tip">
              <span className="info-tip-icon">
                <IconMail size={18} />
              </span>
              <div>
                <strong>Before you write</strong>
                <p>
                  Release dates and air times come from TMDB and AniList, so a title&apos;s own page there is
                  the fastest place to confirm a last-minute change.
                </p>
              </div>
            </div>
          </aside>
        </div>

        <PageAds />
      </div>
    </div>
  );
}
