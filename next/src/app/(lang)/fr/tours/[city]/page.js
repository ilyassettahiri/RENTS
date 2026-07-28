import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ToursListViewCity from 'src/sections/tours-list/tours-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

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

function generateItemListStructuredData(listingData, city, displayCity) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  if (!listingData?.data || !Array.isArray(listingData.data) || listingData.data.length === 0) {
    return null;
  }

  const itemList = listingData.data.map((listing, index) => {
    const attr = listing?.attributes || listing || {};
    const title = attr.title || `Excursion et circuit à ${displayCity}`;
    const urlSlug = attr.url || '';
    const price = attr.price ? String(attr.price) : '0';

    const rawPicture = attr.picture || DEFAULT_IMAGE;

    const picture = rawPicture.startsWith('http')
      ? rawPicture
      : `${imageBaseUrl}${rawPicture}`;


    return {
      '@type': 'ListItem',
      'position': index + 1,
      'item': {
        '@type': 'TouristTrip',
        'name': title,
        'description': cleanText(attr.description || `Excursion et circuit guidé à ${displayCity} disponible sur Rents.ma`),
        'image': picture,
        'offers': {
          '@type': 'Offer',
          'priceCurrency': 'MAD',
          'price': price,
          'availability': 'https://schema.org/InStock',
          'url': `${SITE_URL}/fr/tours/${city}/${urlSlug}`,
        },
        'url': `${SITE_URL}/fr/tours/${city}/${urlSlug}`,
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': `Excursions, circuits et tours à ${displayCity}`,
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
      Accept: 'application/json',
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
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

  const title = `Excursions & Tours à ${displayCity} - Circuits Guidés | Rents.ma`;
  const description = `Découvrez les meilleures excursions, activités et tours guidés à ${displayCity} sur Rents.ma. Réservez des circuits de confiance pour explorer ${displayCity} et ses environs.`;

  return {
    title,
    description,
    keywords: `Tours à ${displayCity}, excursions ${displayCity}, circuit touristique ${displayCity}, visites guidées ${displayCity}, activités ${displayCity}, Rents.ma`,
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
      url: `${SITE_URL}/fr/tours/${city}`,
      siteName: 'Rents.ma',
      title,
      description,
      images: [
        {
          url: DEFAULT_IMAGE,
          width: 1200,
          height: 630,
          alt: `Meilleurs Tours et Excursions à ${displayCity} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_IMAGE],
    },
    alternates: {
      canonical: `${SITE_URL}/fr/tours/${city}`,
      languages: {
        en: `${SITE_URL}/en/tours/${city}`,
        fr: `${SITE_URL}/fr/tours/${city}`,
        'x-default': `${SITE_URL}/en/tours/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ToursPageCity({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Excursions & Tours', 'item': `${SITE_URL}/fr/tours` },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `${SITE_URL}/fr/tours/${city}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `Quelles sont les meilleures excursions à réserver à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `À ${displayCity}, vous pouvez trouver une variété d'excursions allant des visites guidées historiques aux circuits d'aventure dans la nature et le désert environnant.`,
        },
      },
      {
        '@type': 'Question',
        'name': `Comment réserver un tour guidé à ${displayCity} sur Rents.ma ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Consultez les offres d'excursions disponibles à ${displayCity}, puis entrez en contact direct avec l'organisateur local pour confirmer vos dates et votre réservation.`,
        },
      },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/fr/tours/${city}/#webpage`,
    'name': `Excursions & Tours à ${displayCity} | Rents.ma`,
    'url': `${SITE_URL}/fr/tours/${city}`,
    'description': `Explorez et réservez les meilleures excursions et activités à ${displayCity} avec des organisateurs locaux vérifiés.`,
  };

  const listingData = await getCityToursData(city);
  const itemListStructuredData = generateItemListStructuredData(listingData, city, displayCity);

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Structured Data Scripts */}
      <Script
        type="application/ld+json"
        id="tours-city-webpage-structured-data"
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

      {/* Visually hidden semantic heading for search crawlers */}
      <h1 style={{ display: 'none' }}>
        {`Excursions, Circuits & Tours Guidés à ${displayCity}`}
      </h1>

      <ToursListViewCity listingData={listingData} params={params} />
    </MainLayout>
  );
}

ToursPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
