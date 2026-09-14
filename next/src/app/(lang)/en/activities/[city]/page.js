import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ActivitiesListViewCity from 'src/sections/activities-list/activities-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Helper Functions and Constants ---
function formatCityName(city) {
  if (!city) return 'Morocco';
  if (city.toLowerCase() === 'morocco') return 'Morocco';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function generateItemListStructuredData(listingData, city) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  if (!listingData?.data || !Array.isArray(listingData.data) || listingData.data.length === 0) {
    return null;
  }

  const itemList = listingData.data.map((listing, index) => {
    const attributes = listing?.attributes || listing || {};
    const { title, url, picture, price, currency } = attributes;

    const rawPicture = picture || 'https://rents.ma/android-chrome-512x512.png';

    const absoluteImage = rawPicture.startsWith('http')
      ? rawPicture
      : `${imageBaseUrl}${rawPicture}`;

    const activityUrl = `https://rents.ma/en/activities/${city}/${url || ''}`;

    return {
      '@type': 'ListItem',
      'position': index + 1,
      'item': {
        '@type': 'Product',
        'name': title || 'Activity Experience',
        'image': absoluteImage,
        'url': activityUrl,
        'offers': {
          '@type': 'Offer',
          'priceCurrency': currency || 'MAD',
          'price': String(price || '0'),
          'availability': 'https://schema.org/InStock',
          'url': activityUrl,
        },
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': `Best Activities in ${formatCityName(city)}`,
    'numberOfItems': itemList.length,
    'itemListElement': itemList,
  };
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getActivitiesData(city) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchactivitie/${city}?page=1`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
    },
  };

  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      return null;
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching listing data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);
  const pageUrl = `https://rents.ma/en/activities/${city}`;

  const metaTitle = `Best Activities in ${displayCity} - Trusted Experiences on Rents.ma`;
  const metaDescription = `Discover the best activities in ${displayCity} on Rents.ma. From cultural tours to adventure excursions, explore top experiences and book your next adventure with trusted listings.`;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: `Best activities in ${displayCity}, Cultural tours in ${displayCity}, Adventure activities in ${displayCity}, Trusted experiences in ${displayCity} Rents.ma`,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: pageUrl,
      siteName: 'Rents.ma',
      title: metaTitle,
      description: metaDescription,
      images: [
        {
          url: 'https://rents.ma/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Best Activities in ${displayCity} - Trusted Experiences on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: ['https://rents.ma/android-chrome-512x512.png'],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        en: pageUrl,
        fr: `https://rents.ma/fr/activities/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ActivitiesPageCity({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Activities', 'item': 'https://rents.ma/en/activities' },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `https://rents.ma/en/activities/${city}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `What are the best activities to do in ${displayCity}?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Popular activities in ${displayCity} include cultural tours, outdoor excursions, surf lessons, and guided adventures hosted by verified local providers on Rents.ma.`,
        },
      },
      {
        '@type': 'Question',
        'name': `How can I book activities in ${displayCity} on Rents.ma?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Explore verified activity listings in ${displayCity}, review prices and details, and contact organizers directly to arrange your booking.`,
        },
      },
    ],
  };

  const listingData = await getActivitiesData(city);
  const itemListStructuredData = generateItemListStructuredData(listingData, city);

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    'name': `Best Activities in ${displayCity} | Rents.ma`,
    'url': `https://rents.ma/en/activities/${city}`,
    'description': `Discover the best activities in ${displayCity}. Explore top-rated experiences and book your next adventure with trusted listings on Rents.ma.`,
    'mainEntity': itemListStructuredData || {
      '@type': 'ItemList',
      'name': `Activities in ${displayCity}`,
      'itemListElement': [],
    },
  };

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Structured Data */}
      <Script
        type="application/ld+json"
        id="activities-city-webpage-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <Script
        type="application/ld+json"
        id="breadcrumb-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Script
        type="application/ld+json"
        id="activities-city-faq-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {itemListStructuredData && (
        <Script
          type="application/ld+json"
          id="itemlist-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }}
        />
      )}

      {/* Hidden semantic heading for crawler outline parity */}
      <h1 style={{ display: 'none' }}>{`Best Activities in ${displayCity}`}</h1>

      <ActivitiesListViewCity listingData={listingData} params={params} />
    </MainLayout>
  );
}

ActivitiesPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
