'use client';

import Script from 'next/script';
import { useState, useEffect } from 'react';

import { GA_ID, getConsent, isValidGaId, CONSENT_EVENT } from 'src/utils/consent';

// ----------------------------------------------------------------------

// Only the live site reports to Google Analytics. Local and test copies of the site sent their
// visits to the same property, mixed in with real traffic (seen from localhost:3002).
const isLiveSite = () => /^(www\.)?rents\.ma$/.test(window.location.hostname);

// How long to wait after the page has fully loaded before starting Google Analytics.
const DELAY_AFTER_LOAD_MS = 3000;

// Loads Google Analytics 4 (gtag.js) once for the whole site, only for visitors who accepted it
// in the cookie banner (src/utils/consent.js). A visitor who declines later is switched off
// (ga-disable) and their Google Analytics cookies are deleted.
//
// It starts a few seconds after the page has loaded (or at the visitor's first click / key
// press, if sooner) instead of during page start-up: gtag.js cost phones ~0.5s of CPU right
// when the page was becoming usable. The first page view is still sent, just a little later;
// a visitor who leaves within the first ~3 seconds may not be counted.
// (strategy="lazyOnload" was tried first: in this Next.js version it never loaded the script.)
//
// Page views on client-side navigation are tracked by GA4 itself
// ("Enhanced measurement" → "Page changes based on browser history events",
// on by default). Keep that setting on in Google Analytics.
export default function ClientAnalytics() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isValidGaId(GA_ID) || !isLiveSite()) return undefined;

    const disableKey = `ga-disable-${GA_ID}`;
    const onConsent = (event) => {
      window[disableKey] = event.detail !== 'granted';
      if (event.detail === 'granted') setReady(true); // accepted with a click: start now
    };
    window.addEventListener(CONSENT_EVENT, onConsent);
    if (getConsent() !== 'granted') {
      return () => window.removeEventListener(CONSENT_EVENT, onConsent);
    }

    let timer;
    // (unless the visitor declined in the meantime, from the footer link)
    const start = () => getConsent() === 'granted' && setReady(true);
    const startAfterDelay = () => {
      timer = window.setTimeout(start, DELAY_AFTER_LOAD_MS);
    };

    if (document.readyState === 'complete') startAfterDelay();
    else window.addEventListener('load', startAfterDelay, { once: true });

    // An engaged visitor: start right away.
    window.addEventListener('pointerdown', start, { once: true, passive: true });
    window.addEventListener('keydown', start, { once: true });

    return () => {
      window.removeEventListener(CONSENT_EVENT, onConsent);
      window.clearTimeout(timer);
      window.removeEventListener('load', startAfterDelay);
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
  }, []);

  if (!ready || !isValidGaId(GA_ID)) {
    return null;
  }

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
          (window.__rentsPendingEvents || []).forEach(function (e) { gtag('event', e[0], e[1]); });
          window.__rentsPendingEvents = [];
        `}
      </Script>
    </>
  );
}
