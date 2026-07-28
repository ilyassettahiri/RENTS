import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ExcursionsListViewCity from 'src/sections/excursions-list/excursions-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Helper Functions ---
function formatCityName(citySlug) {
  if (!citySlug) return 'Morocco';
  if (citySlug.toLowerCase() === 'morocco') return 'Morocco';
  return citySlug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// --- Structured Data Generators ---
function generateItemListStructuredData(listingData, city) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  if (!listingData?.data || !Array.isArray(listingData.data) || listingData.data.length === 0) {
    return null;
  }

  const itemList = listingData.data.map((listing, index) => {
    const { title, url, picture, price, currency } = listing.attributes || listing || {};
    const absoluteImage = picture
      ? `${imageBaseUrl}${picture}`
      : 'https://rents.ma/android-chrome-512x512.png';

    return {
      '@type': 'ListItem',
      'position': index + 1,
      'item': {
        '@type': 'Event',
        'name': title || 'Excursion',
        'image': absoluteImage,
        'offers': {
          '@type': 'Offer',
          'priceCurrency': currency || 'MAD',
          'price': String(price || '0'),
          'availability': 'https://schema.org/InStock',
          'url': `https://rents.ma/en/excursions/${city}/${url || ''}`,
        },
        'url': `https://rents.ma/en/excursions/${city}/${url || ''}`,
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': `Excursions in ${formatCityName(city)}`,
    'numberOfItems': itemList.length,
    'itemListElement': itemList,
  };
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);
  const pageUrl = `https://rents.ma/en/excursions/${city}`;

  const metaTitle = `Book Excursions & Guided Tours in ${displayCity} | Rents.ma`;
  const metaDescription = `Discover and book the best excursions, day trips, and outdoor tours in ${displayCity}. Connect with top local tour guides and rental providers on Rents.ma.`;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: `Excursions in ${displayCity}, Book tours in ${displayCity}, Day trips ${displayCity}, Local guides ${displayCity}, Adventure travel ${displayCity}, Rents.ma tours`,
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
          alt: `Excursions and Guided Tours in ${displayCity} | Rents.ma`,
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
        fr: `https://rents.ma/fr/excursions/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ExcursionsPageCity({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Excursions', 'item': 'https://rents.ma/en/excursions' },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `https://rents.ma/en/excursions/${city}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `What are the best excursions to book in ${displayCity}?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Popular excursions in ${displayCity} include guided city walking tours, day trips to nearby natural landmarks, desert quad biking, and cultural sightseeing experiences.`,
        },
      },
      {
        '@type': 'Question',
        'name': `How do I reserve a tour guide or excursion in ${displayCity}?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Browse available excursion listings in ${displayCity} on Rents.ma, compare prices, and reach out directly to verified tour organizers to book your adventure.`,
        },
      },
    ],
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchexcursion/${city}?page=1`;
  const authToken = cookies().get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
  };

  const fetchOptions = {
    method: 'GET',
    headers,
  };

  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      throw new Error(`Failed to fetch: ${res.status}`);
    }

    const listingData = await res.json();
    const itemListStructuredData = generateItemListStructuredData(listingData, city);

    const webPageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      'name': `Excursions and Guided Tours in ${displayCity} | Rents.ma`,
      'url': `https://rents.ma/en/excursions/${city}`,
      'description': `Explore local trips and tourist excursions across ${displayCity}. Book directly with authentic providers.`,
      'mainEntity': itemListStructuredData || {
        '@type': 'ItemList',
        'name': `Excursions in ${displayCity}`,
        'itemListElement': [],
      },
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="excursions-city-webpage-schema"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
        />
        <Script
          type="application/ld+json"
          id="breadcrumb-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <Script
          type="application/ld+json"
          id="faq-city-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        {itemListStructuredData && (
          <Script
            type="application/ld+json"
            id="itemlist-structured-data"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }}
          />
        )}

        {/* Hidden semantic H1 outline */}
        <h1 style={{ display: 'none' }}>{`Book Excursions & Guided Tours in ${displayCity}`}</h1>

        <ExcursionsListViewCity listingData={listingData} params={params} />
      </MainLayout>
    );
  } catch (error) {
    console.error('Error fetching Listing data:', error);

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="breadcrumb-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <Script
          type="application/ld+json"
          id="faq-city-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        <h1 style={{ display: 'none' }}>{`Book Excursions & Guided Tours in ${displayCity}`}</h1>

        <ExcursionsListViewCity params={params} listingData={null} />
      </MainLayout>
    );
  }
}

ExcursionsPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
