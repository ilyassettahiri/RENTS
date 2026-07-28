import MainLayout from 'src/layouts/main';
import Script from 'next/script';
import { cookies } from 'next/headers';
import HomeView from 'src/sections/home/home-view';

const SITE_URL = 'https://rents.ma';

export const metadata = {
  title: 'Rent Scooters, Cars, Surf Gear & Stays in Morocco | RENTS.ma',
  description:
    'Morocco’s rental marketplace. Rent scooters with surf racks in Taghazout & Tamraght, cars in Agadir, apartments, and gear across Morocco.',
  keywords: [
    'Rentals in Morocco',
    'Scooter rental Taghazout',
    'Rent a scooter Tamraght',
    'Car rental Agadir airport',
    'Surfboard rental Taghazout',
    'Long term rental Morocco',
    'Motorcycle hire Morocco',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: `${SITE_URL}/en`,
    title: 'Rent Scooters, Cars, Surf Gear & Stays in Morocco | RENTS.ma',
    description:
      'Book verified rentals directly in Morocco. Vehicles, surfboards, housing, and local equipment made simple.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'RENTS.ma - Morocco Rental Marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rent Scooters, Cars, Surf Gear & Stays in Morocco | RENTS.ma',
    description: 'Find trusted rental options across Taghazout, Agadir, Marrakech, and all of Morocco.',
    images: ['/og-image.png'],
  },
  alternates: {
    canonical: `${SITE_URL}/en`,
    languages: {
      en: `${SITE_URL}/en`,
      fr: `${SITE_URL}/fr`,
      'x-default': `${SITE_URL}/en`,
    },
  },
  other: {
    'geo.region': 'MA',
    'geo.placename': 'Taghazout, Tamraght, Agadir, Morocco',
  },
};

export default async function HomePage() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const homeEndpoint = `${API_URL}/home`;
  const authToken = cookies().get('authToken')?.value;

  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
    },
  };

  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    // 10-minute SSR revalidation for public visitors
    fetchOptions.next = { revalidate: 600 };
  }

  // Page-specific schema referencing the layout's global WebSite
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/en/#webpage`,
    url: `${SITE_URL}/en`,
    name: 'Rent Scooters, Cars, Surf Gear & Stays in Morocco | RENTS.ma',
    description: 'Browse Morocco’s top rental options. Rent scooters, cars, homes, and surf gear directly.',
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/en/#website`,
    },
    inLanguage: 'en-US',
  };

  try {
    const response = await fetch(homeEndpoint, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch home data: ${response.status}`);
    }

    const homeData = await response.json();

    return (
      <MainLayout headerOnDark>
        <Script
          type="application/ld+json"
          id="homepage-page-ld"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(pageSchema),
          }}
        />
        <HomeView homeData={homeData} />
      </MainLayout>
    );
  } catch (error) {
    console.error('SSR Data Retrieval Failed:', error);
    return (
      <MainLayout headerOnDark>
        <HomeView homeData={null} />
      </MainLayout>
    );
  }
}
