import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ExcursionPageView from 'src/sections/excursion-page/excursion-page-view';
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

// --- Context-Aware Data Fetching ---
async function getExcursionData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/excursions/${url}`;

  const authToken = cookies().get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(authToken && { Authorization: `Bearer ${authToken}` }),
  };

  const fetchOptions = {
    method: 'GET',
    headers,
  };

  // Evict cache for active dashboard sessions to maintain user-state synchronicity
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
    console.error('Failed to fetch excursion data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, url } = params;
  const type = params.type || 'guidee';
  const displayCity = formatCityName(city);
  const excursionData = await getExcursionData(url);

  let listingPicture = DEFAULT_IMAGE;
  let listingTitle = `Excursion Guidée à ${displayCity} | Rents.ma`;
  let listingDescription = `Découvrez et réservez les meilleures excursions et circuits guidés à ${displayCity}. Trouvez des guides touristiques certifiés et des expériences uniques sur Rents.ma.`;

  if (excursionData?.data?.attributes) {
    const attributes = excursionData.data.attributes;
    listingTitle = attributes.title
      ? `${attributes.title} - Excursion à ${displayCity} | Rents.ma`
      : listingTitle;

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
    keywords: `Excursion ${type} à ${displayCity}, Réserver excursion ${displayCity}, Visites touristiques ${displayCity}, Circuit guidé ${displayCity}, Guide touristique ${displayCity}`,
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
      url: `${SITE_URL}/fr/excursions/${city}/${url}`,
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
      canonical: `${SITE_URL}/fr/excursions/${city}/${url}`,
      languages: {
        en: `${SITE_URL}/en/excursions/${city}/${url}`,
        fr: `${SITE_URL}/fr/excursions/${city}/${url}`,
        'x-default': `${SITE_URL}/en/excursions/${city}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ExcursionPage({ params }) {
  const { city, url } = params;
  const type = params.type || 'guidee';

  const enhancedParams = {
    ...params,
    type,
    category: params.category || 'excursions',
  };

  const serviceData = await getExcursionData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes || {};
  const displayCity = formatCityName(city);

  const listingTitle = attributes.title || `Excursion à ${displayCity}`;
  const rawDescription = attributes.description || `Découvrez cette excursion à ${displayCity}.`;
  const cleanDescription = stripHtmlTags(rawDescription, 250);
  const listingPicture = buildImageUrl(attributes.picture);

  const touristTripSchema = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    'name': listingTitle,
    'description': cleanDescription,
    'image': listingPicture,
    'touristType': type || 'Excursion',
    'provider': {
      '@type': 'Organization',
      'name': attributes.seller?.name || 'Rents.ma',
      'url': SITE_URL,
    },
    'offers': {
      '@type': 'Offer',
      'price': attributes.price ? String(attributes.price) : '0',
      'priceCurrency': 'MAD',
      'availability': 'https://schema.org/InStock',
      'url': `${SITE_URL}/fr/excursions/${city}/${url}`,
    },
    'itinerary': {
      '@type': 'ItemList',
      'itemListElement': [
        {
          '@type': 'ListItem',
          'position': 1,
          'item': {
            '@type': 'TouristAttraction',
            'name': `Départ de ${displayCity}`,
          },
        },
      ],
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Excursions', 'item': `${SITE_URL}/fr/excursions` },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `${SITE_URL}/fr/excursions/${city}` },
      { '@type': 'ListItem', 'position': 4, 'name': listingTitle, 'item': `${SITE_URL}/fr/excursions/${city}/${url}` },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': attributes.seller?.name || 'Rents.ma',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': attributes.address || 'Adresse non fournie',
      'addressLocality': attributes.city || displayCity,
      'postalCode': attributes.zip || '30000',
      'addressCountry': 'MA',
    },
    'url': `${SITE_URL}/fr/excursions/${city}/${url}`,
    'telephone': attributes.phone ? (attributes.phone.startsWith('+') ? attributes.phone : `+212${attributes.phone}`) : '',
  };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script
        id="excursion-tourist-trip-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(touristTripSchema) }}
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

      {/* Semantic DOM structural node for Search Crawlers */}
      <h1 style={{ display: 'none' }}>{listingTitle}</h1>

      <ExcursionPageView params={enhancedParams} serviceData={serviceData} />
    </MainLayout>
  );
}

ExcursionPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    type: PropTypes.string,
    category: PropTypes.string,
  }).isRequired,
};
