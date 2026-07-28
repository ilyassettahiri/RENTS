import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import TourPageView from 'src/sections/tour-page/tour-page-view';
import PropTypes from 'prop-types';

// --- Helper Functions and Constants ---
function formatCityName(city) {
  if (!city) return 'Morocco';
  if (city.toLowerCase() === 'morocco') return 'Morocco';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function cleanText(html, maxLength = 160) {
  if (!html) return '';
  const plain = html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getTourData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/tours/${url}`;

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

  // Condition caching execution state based on identity profile context
  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Failed to fetch tour data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, url } = params;
  const tourData = await getTourData(url);
  const displayCity = formatCityName(city);

  const attributes = tourData?.data?.attributes || {};
  const tourType = attributes.type || 'Guided';

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';
  let listingPicture = 'https://rents.ma/android-chrome-512x512.png';
  if (attributes.picture) {
    listingPicture = attributes.picture.startsWith('http')
      ? attributes.picture
      : `${imageBaseUrl}${attributes.picture}`;
  }

  const rawTitle = attributes.title;
  const listingTitle = rawTitle
    ? `${rawTitle} | ${displayCity} Tours - Rents.ma`
    : `Best ${tourType} Tour in ${displayCity} - Travel Experiences on Rents.ma`;

  const rawDesc = cleanText(attributes.description, 160);
  const listingDescription =
    rawDesc ||
    `Explore top-rated ${tourType.toLowerCase()} tours in ${displayCity} on Rents.ma. Book trusted local travel experiences today!`;

  const pageUrl = `https://rents.ma/en/tours/${city}/${url}`;

  return {
    title: listingTitle,
    description: listingDescription,
    keywords: `${rawTitle || tourType}, ${displayCity} tour, ${tourType} tour ${displayCity}, excursions ${displayCity}, book tour Rents.ma`,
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
      type: 'article',
      locale: 'en_US',
      url: pageUrl,
      siteName: 'Rents.ma',
      title: listingTitle,
      description: listingDescription,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: rawTitle || listingTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: listingTitle,
      description: listingDescription,
      images: [listingPicture],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        en: pageUrl,
        fr: `https://rents.ma/fr/tours/${city}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function TourPage({ params }) {
  const { city, url } = params;
  const serviceData = await getTourData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes || {};
  const displayCity = formatCityName(city);
  const tourType = attributes.type || 'Guided';

  const enhancedParams = {
    ...params,
    type: tourType,
    category: params.category || 'tours',
  };

  const listingTitle = attributes.title || `Unforgettable ${tourType} Tour in ${displayCity}`;
  const rawDescription = cleanText(attributes.description, 300);
  const listingDescription =
    rawDescription || `Discover an exceptional tour experience in ${displayCity} on Rents.ma.`;

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';
  const listingPicture = attributes.picture
    ? attributes.picture.startsWith('http')
      ? attributes.picture
      : `${imageBaseUrl}${attributes.picture}`
    : 'https://rents.ma/android-chrome-512x512.png';

  const pageUrl = `https://rents.ma/en/tours/${city}/${url}`;

  // --- Start of SEO & Schema Variable Generation ---
  const tourSchema = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    'name': listingTitle,
    'description': listingDescription,
    'image': [listingPicture],
    'touristType': tourType,
    'provider': {
      '@type': 'Organization',
      'name': attributes.seller?.name || 'Rents.ma Tours',
      'url': 'https://rents.ma',
    },
    'offers': {
      '@type': 'Offer',
      'price': String(attributes.price || '0'),
      'priceCurrency': attributes.currency || 'MAD',
      'availability': 'https://schema.org/InStock',
      'url': pageUrl,
    },
    'itinerary': {
      '@type': 'ItemList',
      'itemListElement': [
        {
          '@type': 'ListItem',
          'position': 1,
          'item': {
            '@type': 'TouristAttraction',
            'name': `${tourType} Tour in ${displayCity}`,
          },
        },
      ],
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Tours', 'item': 'https://rents.ma/en/tours' },
      {
        '@type': 'ListItem',
        'position': 3,
        'name': displayCity,
        'item': `https://rents.ma/en/tours/${city}`,
      },
      { '@type': 'ListItem', 'position': 4, 'name': listingTitle, 'item': pageUrl },
    ],
  };
  // --- End of SEO & Schema Variable Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script
        id="tour-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tourSchema) }}
      />
      <Script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Visually Hidden Semantic HTML for Search Engine Outline Parity */}
      <article style={{ display: 'none' }}>
        <h1>{listingTitle}</h1>
        <h2>{`Experience an amazing ${tourType.toLowerCase()} tour starting from ${displayCity}`}</h2>
        <p>{listingDescription}</p>
      </article>

      <TourPageView params={enhancedParams} serviceData={serviceData} />
    </MainLayout>
  );
}

TourPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    category: PropTypes.string,
  }).isRequired,
};
