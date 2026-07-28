import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import TourPageView from 'src/sections/tour-page/tour-page-view';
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

function cleanText(text, maxLength = 160) {
  if (!text) return '';
  const plain = text.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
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
  const tourType = attributes.type || 'Guidé';

  const listingTitle = attributes.title || `Meilleur Circuit ${tourType} à ${displayCity} - Rents.ma`;
  const listingDescription = cleanText(
    attributes.description ||
      `Découvrez les meilleurs circuits ${tourType} au départ de ${displayCity}. Réservez votre prochaine aventure avec des organisateurs de confiance sur Rents.ma.`
  );
  const listingPicture = buildImageUrl(attributes.picture);

  return {
    title: listingTitle,
    description: listingDescription,
    keywords: `Circuit ${tourType} à ${displayCity}, Tours ${tourType} à ${displayCity}, Excursion ${displayCity}, Activités ${displayCity}, Rents.ma`,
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
      url: `${SITE_URL}/fr/tours/${city}/${url}`,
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
      canonical: `${SITE_URL}/fr/tours/${city}/${url}`,
      languages: {
        en: `${SITE_URL}/en/tours/${city}/${url}`,
        fr: `${SITE_URL}/fr/tours/${city}/${url}`,
        'x-default': `${SITE_URL}/en/tours/${city}/${url}`,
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
  const tourType = attributes.type || 'Guidé';

  const enhancedParams = {
    ...params,
    type: tourType,
    category: params.category || 'tours',
  };

  const listingTitle = attributes.title || `Circuit ${tourType} inoubliable à ${displayCity}`;
  const listingDescription = cleanText(attributes.description || `Découvrez cette incroyable expérience de circuit à ${displayCity}.`);
  const listingPicture = buildImageUrl(attributes.picture);

  const seoH2 = `Vivez un circuit ${tourType} exceptionnel au départ de ${displayCity}`;

  const tourSchema = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    'name': listingTitle,
    'description': listingDescription,
    'image': listingPicture,
    'touristType': tourType,
    'provider': {
      '@type': 'Organization',
      'name': attributes.seller?.name || 'Rents.ma Tours',
      'url': SITE_URL,
    },
    'offers': {
      '@type': 'Offer',
      'price': attributes.price ? String(attributes.price) : '0',
      'priceCurrency': 'MAD',
      'availability': 'https://schema.org/InStock',
      'url': `${SITE_URL}/fr/tours/${city}/${url}`,
    },
    'itinerary': {
      '@type': 'ItemList',
      'itemListElement': [
        {
          '@type': 'ListItem',
          'position': 1,
          'item': {
            '@type': 'TouristAttraction',
            'name': `Circuit à ${displayCity}`,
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
      { '@type': 'ListItem', 'position': 2, 'name': 'Excursions & Tours', 'item': `${SITE_URL}/fr/tours` },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `${SITE_URL}/fr/tours/${city}` },
      { '@type': 'ListItem', 'position': 4, 'name': listingTitle, 'item': `${SITE_URL}/fr/tours/${city}/${url}` },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/fr/tours/${city}/${url}/#webpage`,
    'name': `${listingTitle} | Rents.ma`,
    'url': `${SITE_URL}/fr/tours/${city}/${url}`,
    'description': listingDescription,
  };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script
        id="tour-webpage-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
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

      {/* Visually Hidden Semantic HTML for Search Crawlers */}
      <article style={{ display: 'none' }}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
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
