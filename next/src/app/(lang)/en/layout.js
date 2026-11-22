import PropTypes from 'prop-types';

import { getListedCategories } from 'src/utils/listing-seo';
import ClientLayout from 'src/app/client-layout';
import ClientAnalytics from 'src/app/client-analytics';

// ----------------------------------------------------------------------

const SITE_URL = 'https://rents.ma';

const DEFAULT_TITLE = 'Scooter, Car & Surf Rentals in Morocco | RENTS.ma';
const DEFAULT_DESCRIPTION =
  'Rent scooters with surf racks, cars and surf gear in Taghazout, Tamraght & Agadir from verified local partners. Delivery to your stay, pay on delivery.';

// Real wide image (1403x800). The old /og-image.png does not exist and returned 404.
const SHARE_IMAGE = {
  url: 'https://cdn.rents.ma/front/categoriescover/motorcycles.jpg',
  width: 1403,
  height: 800,
  alt: 'Scooter with surf rack for rent in Tamraght and Taghazout - RENTS.ma',
};

// Site-wide defaults only. Each page sets its own canonical, hreflang and og:url,
// so the layout must not set them (otherwise pages without their own would claim
// to be the homepage).
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon-32x32.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'en_US',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [SHARE_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport = {
  width: 'device-width',
  themeColor: '#17c1e8',
  initialScale: 1.0,
};

// Organization + WebSite schema, shared by every English page.
// Pages link to these with "@id" (e.g. `${SITE_URL}/en/#website`).
const siteSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'RENTS.ma',
      legalName: 'RENTS S.A.R.L',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/android-chrome-512x512.png`,
        width: 512,
        height: 512,
      },
      image: SHARE_IMAGE.url,
      description:
        'Moroccan rental marketplace based in Tamraght: scooters with surf racks, cars, surf gear and luggage storage from verified local partners.',
      email: 'contact@rents.ma',
      telephone: '+212-673-044836',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Tamraght, Agadir',
        postalCode: '80023',
        addressCountry: 'MA',
      },
      areaServed: 'MA',
      sameAs: [
        'https://facebook.com/profile.php?id=61556972157814',
        'https://instagram.com/rents.ma',
        'https://x.com/rents0ma',
        'https://pinterest.com/rents025',
        'https://www.youtube.com/@RENTS-ma',
        'https://www.linkedin.com/company/105228094',
      ],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+212-673-044836',
          email: 'contact@rents.ma',
          contactType: 'customer service',
          areaServed: 'MA',
          availableLanguage: ['English', 'French'],
        },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/en/#website`,
      name: 'RENTS.ma',
      url: `${SITE_URL}/en`,
      inLanguage: 'en-US',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
};

export default async function RootLayout({ children }) {
  // Menu: leave out sections with no listings (cached for an hour; null = show everything)
  const listedCategories = (await getListedCategories())?.all ?? null;

  // The login cookie is no longer read here. Reading it made every /en and /fr page render
  // fresh for each visit, so nothing could be cached. The browser reads the cookie instead
  // (AuthContextProvider): logged-in users see their account state a moment after load.
  // Login redirects for private pages are done by middleware.js.

  return (
    <html lang="en" dir="ltr">
      <body>
        {/* Plain script tag so the schema is in the server HTML that Google reads */}
        <script
          type="application/ld+json"
          id="site-ld"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema).replace(/</g, '\\u003c') }}
        />

        <ClientAnalytics />

        <ClientLayout lang="en" initialAuthState={false} listedCategories={listedCategories}>
          {children}
        </ClientLayout>
      </body>
    </html>
  );
}

RootLayout.propTypes = {
  children: PropTypes.node.isRequired,
};
