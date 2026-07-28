import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ExcursionsListViewCity from 'src/sections/excursions-list/excursions-list-view-city';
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
    const title = attr.title || `Excursion à ${displayCity}`;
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
        '@type': 'Product',
        'name': title,
        'description': cleanText(attr.description || `Réservez ${title} à ${displayCity} sur Rents.ma`),
        'image': picture,
        'offers': {
          '@type': 'Offer',
          'priceCurrency': 'MAD',
          'price': price,
          'availability': 'https://schema.org/InStock',
          'url': `${SITE_URL}/fr/excursions/${city}/${urlSlug}`,
        },
        'url': `${SITE_URL}/fr/excursions/${city}/${urlSlug}`,
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': `Excursions et circuits guidés à ${displayCity}`,
    'itemListElement': itemList,
  };
}

// --- Dynamic Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);

  const title = `Excursions & Visites Guidées à ${displayCity} | Rents.ma`;
  const description = `Découvrez et réservez les meilleures excursions, circuits touristiques et sorties à la journée à ${displayCity}. Connectez-vous avec des guides locaux certifiés sur Rents.ma.`;

  return {
    title,
    description,
    keywords: `Excursions à ${displayCity}, visites guidées ${displayCity}, circuits touristiques ${displayCity}, guide local ${displayCity}, réservez excursion ${displayCity}, Rents.ma`,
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
      url: `${SITE_URL}/fr/excursions/${city}`,
      siteName: 'Rents.ma',
      title,
      description,
      images: [
        {
          url: DEFAULT_IMAGE,
          width: 1200,
          height: 630,
          alt: `Excursions et Visites Guidées à ${displayCity} - Rents.ma`,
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
      canonical: `${SITE_URL}/fr/excursions/${city}`,
      languages: {
        en: `${SITE_URL}/en/excursions/${city}`,
        fr: `${SITE_URL}/fr/excursions/${city}`,
        'x-default': `${SITE_URL}/en/excursions/${city}`,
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
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Excursions', 'item': `${SITE_URL}/fr/excursions` },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `${SITE_URL}/fr/excursions/${city}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `Quelles sont les excursions les plus populaires à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `À ${displayCity}, vous trouverez des visites guidées historiques, des sorties d'une journée en nature, des circuits dans le désert ou en montagne, et des excursions privées adaptées à tous les groupes.`,
        },
      },
      {
        '@type': 'Question',
        'name': `Comment réserver une excursion à ${displayCity} sur Rents.ma ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Parcourez les offres disponibles à ${displayCity}, sélectionnez le circuit souhaité et entrez en contact direct avec l'organisateur ou guide certifié sur Rents.ma.`,
        },
      },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/fr/excursions/${city}/#webpage`,
    'name': `Excursions et Visites Guidées à ${displayCity} | Rents.ma`,
    'url': `${SITE_URL}/fr/excursions/${city}`,
    'description': `Explorez les circuits touristiques locaux et les excursions d'une journée à ${displayCity}. Organisez votre voyage directement avec des professionnels du secteur.`,
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchexcursion/${city}?page=1`;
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

  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      throw new Error(`Failed to fetch data: ${res.status}`);
    }

    const listingData = await res.json();
    const itemListStructuredData = generateItemListStructuredData(listingData, city, displayCity);

    return (
      <MainLayout headerOnDark headerColor="white">
        {/* Structured Data Scripts */}
        <Script
          type="application/ld+json"
          id="excursions-city-webpage-structured-data"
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
          {`Meilleures Excursions, Visites Guidées et Circuits à ${displayCity}`}
        </h1>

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
        <h1 style={{ display: 'none' }}>
          {`Meilleures Excursions, Visites Guidées et Circuits à ${displayCity}`}
        </h1>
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
