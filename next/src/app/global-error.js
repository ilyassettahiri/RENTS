'use client';

import PropTypes from 'prop-types';

// Last resort when a whole layout fails (the menu data, the theme): Next.js then replaces the
// page with this file, so it has its own <html> and plain styles (no theme is loaded). Language
// from the address: /fr/... in French, everything else in English.

export default function GlobalError({ reset }) {
  const fr = typeof window !== 'undefined' && /^\/fr(\/|$)/.test(window.location.pathname);
  const s = fr
    ? {
        title: 'Un problème est survenu',
        text: "Cette page n'a pas pu être chargée pour le moment. Elle revient en général en quelques secondes.",
        retry: 'Réessayer',
        home: "Retour à l'accueil",
      }
    : {
        title: 'Something went wrong',
        text: 'This page could not be loaded just now. It is usually back in a few seconds.',
        retry: 'Try again',
        home: 'Back to home',
      };
  const btn = {
    display: 'inline-block',
    padding: '12px 22px',
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 15,
    textDecoration: 'none',
    cursor: 'pointer',
    margin: 6,
  };

  return (
    <html lang={fr ? 'fr' : 'en'}>
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif', background: '#f8fafc', color: '#1f2937' }}>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
          <div style={{ maxWidth: 520 }}>
            <div style={{ fontWeight: 900, fontSize: 28, letterSpacing: 1, marginBottom: 32 }}>RENTS</div>
            <h1 style={{ fontSize: 28, margin: '0 0 12px', lineHeight: 1.25 }}>{s.title}</h1>
            <p style={{ color: '#6b7280', fontSize: 16, lineHeight: 1.6, margin: '0 0 28px' }}>{s.text}</p>
            <button type="button" onClick={() => (reset ? reset() : window.location.reload())} style={{ ...btn, border: 0, background: '#1e90ff', color: '#fff' }}>
              {s.retry}
            </button>
            <a href={fr ? '/fr' : '/en'} style={{ ...btn, border: '1px solid #cbd5e1', color: '#1f2937' }}>
              {s.home}
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}

GlobalError.propTypes = {
  reset: PropTypes.func,
};
