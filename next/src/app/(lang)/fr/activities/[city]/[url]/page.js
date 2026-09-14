import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ActivitiePageView from 'src/sections/activitie-page/activitie-page-view';
import PropTypes from 'prop-types';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Helper Functions ---
function formatCityName(city) {
  if (!city) return 'Maroc';
  const lower = city.toLowerCase();
  if (lower === 'morocco' || lower === 'maroc') return 'Tout le Maroc';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function stripHtmlTags(html, maxLength = 160) {
  if (!html) return '';
  const plain = html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

function buildImageUrl(picturePath) {
  if (!picturePath) return DEFAULT_IMAGE;
  if (picturePath.startsWith('http')) return picturePath;
  const baseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';
  return `${baseUrl}${picturePath}`;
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
  const displayCity = formatCityName(city);
  const activityData = await getActivityData(url);

  let listingPicture = DEFAULT_IMAGE;
  let listingTitle = `Meilleure Activité à ${displayCity} | Rents.ma`;
  let listingDescription = `Découvrez et réservez les meilleures activités et expériences à ${displayCity} sur Rents.ma.`;

  if (activityData?.data?.attributes) {
    const attributes = activityData.data.attributes;
    const activityType = type || attributes.type || 'Loisir';

    listingTitle = attributes.title
      ? `${attributes.title} - Activité à ${displayCity} | Rents.ma`
      : `Activité ${activityType} à ${displayCity} | Rents.ma`;

    if (attributes.description) {
      listingDescription = stripHtmlTags(attributes.description, 160);
    }

    if (attributes.picture) {
      listingPicture = buildImageUrl(attributes.picture);
    }
  }

  return {
    title: listingTitle,
    description: listingDescription,
    keywords: `Activité ${type || ''} à ${displayCity}, loisirs ${displayCity}, excursion ${displayCity}, aventures ${displayCity}, Rents.ma`,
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
      locale: 'fr_FR',
      url: `${SITE_URL}/fr/activities/${city}/${url}`,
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
      canonical: `${SITE_URL}/fr/activities/${city}/${url}`,
      languages: {
        en: `${SITE_URL}/en/activities/${city}/${url}`,
        fr: `${SITE_URL}/fr/activities/${city}/${url}`,
        'x-default': `${SITE_URL}/en/activities/${city}/${url}`,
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

  const attributes = activityData.data.attributes || {};
  const displayCity = formatCityName(city);
  const activityType = type || attributes.type || 'Loisir';

  const enhancedParams = {
    ...params,
    type: activityType,
    category: params.category || 'activities',
  };

  const listingTitle = attributes.title || `Activité ${activityType} à ${displayCity}`;
  const rawDescription = attributes.description || `Découvrez cette expérience unique à ${displayCity}.`;
  const cleanDescription = stripHtmlTags(rawDescription, 250);
  const listingPicture = buildImageUrl(attributes.picture);

  const seoH2 = `Explorez ${activityType} à ${displayCity} : Une Expérience Inoubliable`;

  const activitySchema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    'name': listingTitle,
    'description': cleanDescription,
    'image': listingPicture,
    'startDate': new Date().toISOString(),
    'endDate': '2026-12-31T23:59:59Z',
    'location': {
      '@type': 'Place',
      'name': displayCity,
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': attributes.address || 'Adresse non fournie',
        'addressLocality': attributes.city || displayCity,
        'postalCode': attributes.zip || '30000',
        'addressCountry': 'MA',
      },
    },
    'offers': {
      '@type': 'Offer',
      'url': `${SITE_URL}/fr/activities/${city}/${url}`,
      'price': attributes.price ? String(attributes.price) : '0',
      'priceCurrency': 'MAD',
      'availability': 'https://schema.org/InStock',
      'validFrom': new Date().toISOString(),
    },
    'organizer': {
      '@type': 'Organization',
      'name': attributes.seller?.name || 'Rents.ma Partner',
      'url': SITE_URL,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Activités', 'item': `${SITE_URL}/fr/activities` },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `${SITE_URL}/fr/activities/${city}` },
      { '@type': 'ListItem', 'position': 4, 'name': activityType, 'item': `${SITE_URL}/fr/activities/${city}` },
      { '@type': 'ListItem', 'position': 5, 'name': listingTitle, 'item': `${SITE_URL}/fr/activities/${city}/${url}` },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': attributes.seller?.name || 'Rents.ma Partner',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': attributes.address || 'Adresse non fournie',
      'addressLocality': attributes.city || displayCity,
      'postalCode': attributes.zip || '30000',
      'addressCountry': 'MA',
    },
    'url': `${SITE_URL}/fr/activities/${city}/${url}`,
    'telephone': attributes.phone ? `+212${attributes.phone}` : '',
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

      {/* Visually Hidden Semantic HTML for Search Crawlers */}
      <article style={{ display: 'none' }}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{cleanDescription}</p>
      </article>

      <ActivitiePageView params={enhancedParams} serviceData={activityData} />
    </MainLayout>
  );
}

ActivitiePage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string,
    url: PropTypes.string.isRequired,
    category: PropTypes.string,
  }).isRequired,
};
