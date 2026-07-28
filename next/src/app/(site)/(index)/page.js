import MainLayout from 'src/layouts/main';
import Script from 'next/script';
import { cookies } from 'next/headers';
import HomeView from 'src/sections/home/home-view';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getHomeData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const homeEndpoint = `${API_URL}/home`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
    },
  };

  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(homeEndpoint, fetchOptions);

    if (!res.ok) {
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching homepage data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation (Overrides RootLayout defaults for the Homepage) ---
export const metadata = {
  title: 'RENTS.ma – Rent Anything in Morocco: Cars, Bikes, Scooters & Properties',
  description:
    'Browse Morocco’s top rental options on RENTS.ma. Rent cars, homes, scooters, surf gear, and equipment from a reliable platform that makes renting easy.',
  keywords:
    'Rentals in Morocco, Car rentals, Property rentals, Scooter rental Agadir, Taghazout rentals, Bike rentals, Marrakech rentals, Casablanca rentals',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: `${SITE_URL}/`,
    siteName: 'RENTS.ma',
    title: 'RENTS.ma - Rent Anything in Morocco: Cars, Bikes & More',
    description:
      'Find trusted rental options for cars, bikes, scooters, properties, and equipment in Morocco.',
    images: [
      {
        url: DEFAULT_IMAGE,
        width: 512,
        height: 512,
        alt: 'RENTS.ma – Morocco’s Leading Rental Marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RENTS.ma - Rent Anything in Morocco: Cars, Bikes & More',
    description: 'Find trusted rental options for cars, bikes, properties, and equipment in Morocco.',
    images: [DEFAULT_IMAGE],
  },
  alternates: {
    canonical: `${SITE_URL}/`,
    languages: {
      en: `${SITE_URL}/en`,
      fr: `${SITE_URL}/fr`,
      'x-default': `${SITE_URL}/`,
    },
  },
};

// --- Page Component ---
export default async function HomePage() {
  const fallbackHomeData = {
    hero: {
      title: 'Discover the Best Rentals in Morocco',
      description:
        'Explore cars, bikes, scooters, properties, and equipment for rent in Marrakech, Agadir, Casablanca, and beyond.',
    },
    categories: [
      { name: 'Cars', description: 'Find the best car rentals in Morocco' },
      { name: 'Properties', description: 'Explore rental properties across Morocco' },
      { name: 'Bikes & Scooters', description: 'Rent bikes and scooters for city tours and adventures' },
    ],
  };

  const fetchedData = await getHomeData();
  const homeData = fetchedData || fallbackHomeData;

  // WebSite Schema with Sitelinks SearchBox
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'RENTS.ma',
    'url': `${SITE_URL}/`,
    'potentialAction': {
      '@type': 'SearchAction',
      'target': `${SITE_URL}/en/search?query={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  // WebPage Schema
  const webpageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/#webpage`,
    'name': 'RENTS.ma – Rent Anything in Morocco',
    'url': `${SITE_URL}/`,
    'description':
      'Browse Morocco’s premier rental marketplace. Find cars, bikes, scooters, properties, and equipment for rent in Marrakech, Agadir, and Casablanca.',
  };

  // Breadcrumb Schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Home',
        'item': `${SITE_URL}/`,
      },
    ],
  };

  return (
    <MainLayout headerOnDark>
      {/* JSON-LD Schemas (Organization schema is handled globally by RootLayout) */}
      <Script
        type="application/ld+json"
        id="homepage-website-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <Script
        type="application/ld+json"
        id="homepage-webpage-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webpageSchema) }}
      />
      <Script
        type="application/ld+json"
        id="homepage-breadcrumb-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Visually hidden semantic H1 tag for search crawlers */}
      <h1 style={{ display: 'none' }}>
        RENTS.ma - Rent Anything in Morocco: Cars, Scooters, Bikes & Properties
      </h1>

      <HomeView homeData={homeData} />
    </MainLayout>
  );
}
