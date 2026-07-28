import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ActivitiesListViewCity from 'src/sections/activities-list/activities-list-view-city';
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
    const title = attr.title || `Activité à ${displayCity}`;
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
          'url': `${SITE_URL}/fr/activities/${city}/${urlSlug}`,
        },
        'url': `${SITE_URL}/fr/activities/${city}/${urlSlug}`,
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': `Activités et excursions à ${displayCity}`,
    'itemListElement': itemList,
  };
}

// --- Dynamic Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);

  const title = `Meilleures Activités à ${displayCity} - Excursions & Loisirs | Rents.ma`;
  const description = `Découvrez et réservez les meilleures activités, excursions et aventures à ${displayCity} sur Rents.ma. Circuits en quad, surf, visites guidées et plus au meilleur prix.`;

  return {
    title,
    description,
    keywords: `Activités à ${displayCity}, excursions ${displayCity}, loisirs ${displayCity}, aventures ${displayCity}, réservez activités ${displayCity}, Rents.ma`,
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
      url: `${SITE_URL}/fr/activities/${city}`,
      siteName: 'Rents.ma',
      title,
      description,
      images: [
        {
          url: DEFAULT_IMAGE,
          width: 1200,
          height: 630,
          alt: `Meilleures Activités à ${displayCity} - Rents.ma`,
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
      canonical: `${SITE_URL}/fr/activities/${city}`,
      languages: {
        en: `${SITE_URL}/en/activities/${city}`,
        fr: `${SITE_URL}/fr/activities/${city}`,
        'x-default': `${SITE_URL}/en/activities/${city}`,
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
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Activités', 'item': `${SITE_URL}/fr/activities` },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `${SITE_URL}/fr/activities/${city}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `Quelles sont les meilleures activités à faire à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `À ${displayCity}, vous pouvez profiter d'une grande variété d'activités, notamment des excursions guidées, circuits en plein air, activités nautiques et aventures en quad avec des prestataires locaux de confiance.`,
        },
      },
      {
        '@type': 'Question',
        'name': `Comment réserver une excursion ou activité à ${displayCity} sur Rents.ma ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Parcourez les offres disponibles à ${displayCity}, consultez les détails de l'expérience et contactez directement l'organisateur vérifié sur Rents.ma pour confirmer votre réservation.`,
        },
      },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/fr/activities/${city}/#webpage`,
    'name': `Meilleures Activités et Excursions à ${displayCity} | Rents.ma`,
    'url': `${SITE_URL}/fr/activities/${city}`,
    'description': `Découvrez et réservez les meilleures activités, excursions et loisirs à ${displayCity} avec des professionnels locaux certifiés.`,
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchactivitie/${city}?page=1`;
  const authToken = cookies().get('authToken')?.value;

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
    const response = await fetch(listingEndpoint, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch activities data: ${response.status}`);
    }

    const listingData = await response.json();
    const itemListStructuredData = generateItemListStructuredData(listingData, city, displayCity);

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="activities-city-webpage-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
        />

        <Script
          id="breadcrumb-structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />

        <Script
          id="faq-city-structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        {itemListStructuredData && (
          <Script
            id="itemlist-structured-data"
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }}
          />
        )}

        {/* Visually hidden semantic header for crawlers */}
        <h1 style={{ display: 'none' }}>
          {`Meilleures Activités, Excursions et Loisirs à ${displayCity}`}
        </h1>

        <ActivitiesListViewCity listingData={listingData} params={params} />
      </MainLayout>
    );
  } catch (error) {
    console.error('Error fetching Listing data:', error);
    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          id="breadcrumb-structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <h1 style={{ display: 'none' }}>
          {`Meilleures Activités, Excursions et Loisirs à ${displayCity}`}
        </h1>
        <ActivitiesListViewCity params={params} listingData={null} />
      </MainLayout>
    );
  }
}

ActivitiesPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
