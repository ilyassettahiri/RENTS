import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import HomeViewCity from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';

// Helper to format "taghazout" into "Taghazout"
const formatCityName = (cityStr = '') =>
  cityStr
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

const categories = [
  { value: 'scooters', label: 'Scooters' },
  { value: 'motorcycles', label: 'Motorcycles' },
  { value: 'surf', label: 'Surf Gear' },
  { value: 'cars', label: 'Cars' },
  { value: 'villas', label: 'Villas' },
  { value: 'apartments', label: 'Apartments' },
  { value: 'riads', label: 'Riads' },
  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'bicycles', label: 'Bicycles' },
  { value: 'boats', label: 'Boats' },
];

const generateListItems = (categoriesList, citySlug, formattedCity) =>
  categoriesList.map((category, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: `${category.label} rentals in ${formattedCity}`,
    url: `${SITE_URL}/en/${citySlug}/${category.value}-rentals`,
  }));

export async function generateMetadata({ params }) {
  const { city } = params;
  const cityName = formatCityName(city);

  const title = `Rent Scooters, Cars, Surf Gear & Stays in ${cityName} | RENTS.ma`;
  const description = `Find top-rated rentals in ${cityName}, Morocco. Book scooters with surf racks, cars, apartments, riads, and local gear directly on RENTS.ma.`;

  return {
    title,
    description,
    keywords: [
      `Rentals in ${cityName}`,
      `Scooter rental ${cityName}`,
      `Car rental ${cityName}`,
      `Surfboard rental ${cityName}`,
      `Apartments for rent ${cityName}`,
      `Agadir airport transfer to ${cityName}`,
    ],
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `${SITE_URL}/en/${city}`,
      title,
      description,
      images: [
        {
          url: `${SITE_URL}/og-image.png`, // 1200x630 banner
          width: 1200,
          height: 630,
          alt: `Rentals in ${cityName} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${SITE_URL}/og-image.png`],
    },
    alternates: {
      canonical: `${SITE_URL}/en/${city}`,
      languages: {
        en: `${SITE_URL}/en/${city}`,
        fr: `${SITE_URL}/fr/${city}`,
        'x-default': `${SITE_URL}/en/${city}`,
      },
    },
    other: {
      'geo.region': 'MA',
      'geo.placename': `${cityName}, Morocco`,
    },
  };
}

export default async function HomeCityPage({ params }) {
  const { city } = params;
  const cityName = formatCityName(city);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_URL}/en`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: cityName,
        item: `${SITE_URL}/en/${city}`,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `How much does it cost to rent in ${cityName}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Rental prices in ${cityName} vary: scooters start around 100-150 MAD/day, cars from 250 MAD/day, surfboards from 80 MAD/day, and apartments from 400 MAD/night.`,
        },
      },
      {
        '@type': 'Question',
        name: `Can I get a scooter with a surf rack delivered in ${cityName}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Yes, many providers on RENTS.ma offer scooters equipped with surf racks and deliver directly to your hostel, hotel, or camp in ${cityName}.`,
        },
      },
      {
        '@type': 'Question',
        name: `What documents do I need to rent a vehicle or stay in ${cityName}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Vehicle rentals require a valid national/international driver’s license and passport/ID. Stays and apartments require a valid passport or legal identity document.`,
        },
      },
    ],
  };

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/en/${city}/#webpage`,
    url: `${SITE_URL}/en/${city}`,
    name: `Rentals in ${cityName} | RENTS.ma`,
    description: `Find vehicles, stays, surf gear, and local rentals in ${cityName}. Verified options on RENTS.ma.`,
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/en/#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: generateListItems(categories, city, cityName),
    },
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}?page=1`;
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
    // 1-hour ISR revalidation for city pages
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const response = await fetch(listingEndpoint, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch city data: ${response.status}`);
    }

    const listingData = await response.json();

    return (
      <MainLayout headerOnDark headerColor="white">
        {/* Clean WebPage + Category ItemList Schema */}
        <Script
          type="application/ld+json"
          id="city-page-ld"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
        />

        {/* City Specific Breadcrumb & FAQ Schema */}
        <Script
          type="application/ld+json"
          id="city-breadcrumb-ld"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <Script
          type="application/ld+json"
          id="city-faq-ld"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        <HomeViewCity listingData={listingData} params={params} />
      </MainLayout>
    );
  } catch (error) {
    console.error('Error fetching Listing data:', error);
    return (
      <MainLayout headerOnDark headerColor="white">
        <HomeViewCity params={params} listingData={null} />
      </MainLayout>
    );
  }
}

HomeCityPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
