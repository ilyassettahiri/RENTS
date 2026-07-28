import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ToursListViewCity from 'src/sections/tours-list/tours-list-view-city';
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

    const tourUrl = `https://rents.ma/en/tours/${city}/${url || ''}`;

    return {
      '@type': 'ListItem',
      'position': index + 1,
      'item': {
        '@type': 'TouristTrip',
        'name': title || `Guided Tour in ${formatCityName(city)}`,
        'image': absoluteImage,
        'url': tourUrl,
        'offers': {
          '@type': 'Offer',
          'priceCurrency': currency || 'MAD',
          'price': String(price || '0'),
          'availability': 'https://schema.org/InStock',
          'url': tourUrl,
        },
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': `Best Tours and Excursions in ${formatCityName(city)}`,
    'numberOfItems': itemList.length,
    'itemListElement': itemList,
  };
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getCityToursData(city) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchtour/${city}?page=1`;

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
    console.error('Error fetching city tours listing data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);
  const pageUrl = `https://rents.ma/en/tours/${city}`;

  const metaTitle = `Best Tours in ${displayCity} | Guided Trips & Excursions on Rents.ma`;
  const metaDescription = `Discover and book top-rated guided tours in ${displayCity} on Rents.ma. Explore local sightseeing, cultural walks, desert trips, and outdoor adventures with verified operators.`;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: `Best tours in ${displayCity}, Day trips ${displayCity}, Excursions in ${displayCity}, ${displayCity} guided tours, Travel experiences ${displayCity} Rents.ma`,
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
          alt: `Best Tours in ${displayCity} - Rents.ma`,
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
        fr: `https://rents.ma/fr/tours/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ToursPageCity({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);
  const pageUrl = `https://rents.ma/en/tours/${city}`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Tours', 'item': 'https://rents.ma/en/tours' },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': pageUrl },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `What are the top guided tours available in ${displayCity}?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Popular tours in ${displayCity} include historical city walking tours, local food and culture excursions, desert or mountain day trips, and outdoor adventure activities.`,
        },
      },
      {
        '@type': 'Question',
        'name': `How do I reserve a tour in ${displayCity} on Rents.ma?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Select your preferred tour in ${displayCity} from the active listings, review itinerary details and pricing, and contact the tour provider directly to book.`,
        },
      },
    ],
  };

  const listingData = await getCityToursData(city);
  const itemListStructuredData = generateItemListStructuredData(listingData, city);

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    'name': `Best Tours in ${displayCity} | Rents.ma`,
    'url': pageUrl,
    'description': `Discover the top tours and travel excursions in ${displayCity}. Book local guides, desert trips, and cultural experiences on Rents.ma.`,
    'mainEntity': itemListStructuredData || {
      '@type': 'ItemList',
      'name': `Tours in ${displayCity}`,
      'itemListElement': [],
    },
  };

  if (!listingData) {
    return (
      <MainLayout headerOnDark headerColor="white">
        <ToursListViewCity params={params} listingData={null} />
      </MainLayout>
    );
  }

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Structured Data Scripts */}
      <Script
        type="application/ld+json"
        id="tours-city-webpage-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <Script
        type="application/ld+json"
        id="breadcrumb-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Script
        type="application/ld+json"
        id="tours-city-faq-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {itemListStructuredData && (
        <Script
          type="application/ld+json"
          id="itemlist-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }}
        />
      )}

      {/* Visually hidden heading for search engine outline parity */}
      <h1 style={{ display: 'none' }}>{`Best Tours and Day Trips in ${displayCity}`}</h1>

      <ToursListViewCity listingData={listingData} params={params} />
    </MainLayout>
  );
}

ToursPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
