import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ActivitiePageView from 'src/sections/activitie-page/activitie-page-view';
import PropTypes from 'prop-types';

// --- Helper Functions and Constants ---
function stripHtmlTags(html) {
  if (!html) return '';
  return html
    .replace(/<\/?[^>]+(>|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatCityName(city) {
  if (!city) return 'Morocco';
  if (city.toLowerCase() === 'morocco') return 'Morocco';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getActivityData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/activities/${url}`;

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
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Failed to fetch activity data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const activityData = await getActivityData(url);
  const displayCity = formatCityName(city);

  const attributes = activityData?.data?.attributes || activityData?.data;
  const activityType = attributes?.type || type || 'Experience';

  let listingPicture = 'https://rents.ma/android-chrome-512x512.png';
  let listingTitle = `Best ${activityType} Activity in ${displayCity} | Rents.ma`;
  let listingDescription = `Explore top-rated ${activityType} activities in ${displayCity}. Book unique tours, excursions, and adventures with trusted listings on Rents.ma.`;

  if (attributes) {
    listingTitle = attributes.title ? `${attributes.title} | Rents.ma` : listingTitle;
    const plainDescription = stripHtmlTags(attributes.description || '');
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;

    if (attributes.picture) {
      const imageBase = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';
      listingPicture = attributes.picture.startsWith('http')
        ? attributes.picture
        : `${imageBase}${attributes.picture}`;
    }
  }

  const pageUrl = `https://rents.ma/en/activities/${city}/${url}`;

  return {
    title: listingTitle,
    description: listingDescription,
    keywords: `Best ${activityType} in ${displayCity}, Book ${activityType} ${displayCity}, Tours in ${displayCity}, Things to do in ${displayCity}, Rents.ma`,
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
          alt: listingTitle,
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
        fr: `https://rents.ma/fr/activities/${city}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ActivitiePage({ params }) {
  const { city, type, url } = params;
  const activityData = await getActivityData(url);

  if (!activityData || !activityData.data) {
    notFound();
  }

  const attributes = activityData.data.attributes || activityData.data;
  const displayCity = formatCityName(city);
  const activityType = attributes.type || type || 'Experience';

  const enhancedParams = {
    ...params,
    type: activityType,
    category: params.category || 'activities',
  };

  const listingTitle = attributes.title || `Best ${activityType} Activity in ${displayCity}`;
  const listingDescription = stripHtmlTags(attributes.description) || `Discover unique ${activityType} activities in ${displayCity}.`;

  const imageBase = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';
  const rawPicture = attributes.picture || 'https://rents.ma/android-chrome-512x512.png';

  const listingPicture = rawPicture.startsWith('http')
    ? rawPicture
    : `${imageBase}${rawPicture}`;

  const pageUrl = `https://rents.ma/en/activities/${city}/${url}`;
  const seoH2 = `Unforgettable ${activityType} Experiences in ${displayCity}`;

  const activitySchema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    'name': listingTitle,
    'description': listingDescription.substring(0, 250),
    'image': listingPicture,
    'startDate': new Date().toISOString(),
    'endDate': '2026-12-31T23:59:59Z',
    'location': {
      '@type': 'Place',
      'name': displayCity,
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': attributes.address || 'Morocco',
        'addressLocality': attributes.city || displayCity,
        'addressCountry': 'MA',
      },
    },
    'offers': {
      '@type': 'Offer',
      'price': String(attributes.price || '0'),
      'priceCurrency': attributes.currency || 'MAD',
      'availability': 'https://schema.org/InStock',
      'url': pageUrl,
      'validFrom': new Date().toISOString(),
    },
    'organizer': {
      '@type': 'Organization',
      'name': attributes.seller?.name || 'Rents.ma Activity Provider',
      'url': 'https://rents.ma',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Activities', 'item': 'https://rents.ma/en/activities' },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `https://rents.ma/en/activities/${city}` },
      { '@type': 'ListItem', 'position': 4, 'name': listingTitle, 'item': pageUrl },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': attributes.seller?.name || 'Rents.ma Activity Provider',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': attributes.address || 'Morocco',
      'addressLocality': attributes.city || displayCity,
      'postalCode': attributes.zip || '',
      'addressCountry': 'MA',
    },
    'url': pageUrl,
    ...(attributes.phone && {
      'telephone': `+212${attributes.phone.replace(/^\+?212/, '')}`,
    }),
  };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script
        id="activity-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(activitySchema) }}
      />
      <Script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Script
        id="local-business-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />

      {/* Visually Hidden Semantic HTML for Search Engine Crawlers */}
      <article style={{ display: 'none' }}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{listingDescription}</p>
      </article>

      <ActivitiePageView params={enhancedParams} serviceData={activityData} />
    </MainLayout>
  );
}

ActivitiePage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    category: PropTypes.string,
  }).isRequired,
};
