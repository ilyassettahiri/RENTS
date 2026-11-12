'use client';

import Script from 'next/script';

// ----------------------------------------------------------------------

const GA_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;

// Only an ID shaped like "G-XXXXXXX" goes into the inline script.
const isValidGaId = (id) => typeof id === 'string' && /^G-[A-Z0-9]+$/.test(id);

// Loads Google Analytics 4 (gtag.js) once for the whole site.
//
// Page views on client-side navigation are tracked by GA4 itself
// ("Enhanced measurement" → "Page changes based on browser history events",
// on by default). Keep that setting on in Google Analytics.
export default function ClientAnalytics() {
  if (!isValidGaId(GA_ID)) {
    return null;
  }

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  );
}
