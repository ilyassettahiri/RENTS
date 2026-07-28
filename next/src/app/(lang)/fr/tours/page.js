import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ToursView from 'src/sections/tours-list/tours-list-view';
import Script from 'next/script';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Helper Functions and Constants ---
const topCitiesInMoroccoFr = [
  { name: 'Marrakech', url: 'marrakech' },
  { name: 'Agadir', url: 'agadir' },
  { name: 'Casablanca', url: 'casablanca' },
  { name: 'Fès', url: 'fes' },
  { name: 'Tanger', url: 'tanger' },
  { name: 'Rabat', url: 'rabat' },
  { name: 'Taghazout', url: 'taghazout' },
  { name: 'Tamraght', url: 'tamraght' },
  { name: 'Tétouan', url: 'tetouan' },
  { name: 'Essaouira', url: 'essaouira' },
  { name: 'Chefchaouen', url: 'chefchaouen' },
  { name: 'Merzouga', url: 'merzouga' },
  { name: 'Ouarzazate', url: 'ouarzazate' },
  { name: 'Errachidia', url: 'errachidia' },
  { name: 'Dakhla', url: 'dakhla' },
  { name: 'Al Hoceïma', url: 'al-hoceima' },
  { name: 'Imsouane', url: 'imsouane' },
];

function cleanText(text, maxLength = 160) {
  if (!text) return '';
  const plain = text.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

function generateItemListStructuredData(listingData) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  if (listingData?.data && Array.isArray(listingData.data) && listingData.data.length > 0) {
    const itemList = listingData.data.slice(0, 15).map((listing, index) => {
      const attr = listing?.attributes || listing || {};
      const title = attr.title || 'Excursion et circuit guidé au Maroc';
      const urlSlug = attr.url || '';
      const citySlug = attr.city_slug || attr.city || 'morocco';
      const price = attr.price ? String(attr.price) : '0';
      const picture = attr.picture
        ? attr.picture.startsWith('http')
          ? attr.picture
          : `${imageBaseUrl}${attr.picture}`
        : DEFAULT_IMAGE;

      return {
        '@type': 'ListItem',
        'position': index + 1,
        'item': {
          '@type': 'TouristTrip',
          'name': title,
          'description': cleanText(attr.description || 'Découvrez nos meilleurs circuits et excursions au Maroc.'),
          'image': picture,
          'offers': {
            '@type': 'Offer',
            'priceCurrency': 'MAD',
            'price': price,
            'availability': 'https://schema.org/InStock',
            'url': `${SITE_URL}/fr/tours/${citySlug}/${urlSlug}`,
          },
          'url': `${SITE_URL}/fr/tours/${citySlug}/${urlSlug}`,
        },
      };
    });

    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      'name': 'Excursions et circuits guidés en vedette au Maroc',
      'itemListElement': itemList,
    };
  }

  // Fallback ItemList using Top Cities
  const cityItems = topCitiesInMorocco.map((city, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': `Excursions et tours à ${city.name}`,
    'url': `${SITE_URL}/fr/tours/${city.url}`,
  }));

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': 'Destinations d\'excursions et de circuits populaires au Maroc',
    'itemListElement': cityItems,
  };
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getAllToursData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/tour/search?page=1`;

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
    console.error('Error fetching root tours list data:', error);
    return null;
  }
}

// --- Server-Side Metadata Definition ---
export const metadata = {
  title: 'Excursions & Tours au Maroc - Meilleures Activités | Rents.ma',
  description:
    'Découvrez les meilleures excursions, circuits dans le désert et tours guidés au Maroc sur Rents.ma. Réservez des activités inoubliables à Marrakech, Agadir, Merzouga et plus encore.',
  keywords:
    'Tours au Maroc, excursions Marrakech, circuit désert Maroc, visites guidées Maroc, excursions Agadir, activités touristiques Maroc, Rents.ma',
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
    url: `${SITE_URL}/fr/tours`,
    siteName: 'Rents.ma',
    title: 'Excursions & Tours au Maroc - Meilleures Activités | Rents.ma',
    description:
      'Explorez des circuits de confiance au Maroc. Découvrez le désert du Sahara, les villes impériales et les côtes marocaines avec nos guides locaux vérifiés.',
    images: [
      {
        url: DEFAULT_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Excursions et Tours au Maroc sur Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Excursions & Tours au Maroc - Meilleures Activités | Rents.ma',
    description:
      'Découvrez les meilleures excursions et circuits guidés au Maroc sur Rents.ma. Réservez des expériences de voyage exceptionnelles.',
    images: [DEFAULT_IMAGE],
  },
  alternates: {
    canonical: `${SITE_URL}/fr/tours`,
    languages: {
      en: `${SITE_URL}/en/tours`,
      fr: `${SITE_URL}/fr/tours`,
      'x-default': `${SITE_URL}/en/tours`,
    },
  },
};

// --- Page Component ---
export default async function ToursPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Accueil',
        'item': `${SITE_URL}/fr`,
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': 'Excursions & Tours',
        'item': `${SITE_URL}/fr/tours`,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'Quelles sont les excursions les plus populaires au Maroc ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Les excursions les plus prisées incluent les circuits dans le désert de Merzouga et Zagora, les visites guidées de la médina de Marrakech et Fès, les escapades côtières à Essaouira, ainsi que la vallée de l\'Ourika.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Comment réserver un tour ou une excursion sur Rents.ma ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Sélectionnez votre destination et l\'excursion de votre choix sur Rents.ma, puis contactez directement l\'organisateur ou le guide partenaire vérifié pour réserver votre activité.',
        },
      },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/fr/tours/#webpage`,
    'name': 'Excursions & Tours au Maroc | Rents.ma',
    'url': `${SITE_URL}/fr/tours`,
    'description':
      'Découvrez et réservez les meilleures excursions, activités et circuits guidés à travers le Maroc sur Rents.ma.',
  };

  const listingData = await getAllToursData();
  const itemListStructuredData = generateItemListStructuredData(listingData);

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="tours-webpage-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />

      <Script
        type="application/ld+json"
        id="breadcrumb-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Script
        type="application/ld+json"
        id="tours-faq-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {itemListStructuredData && (
        <Script
          type="application/ld+json"
          id="tours-itemlist-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }}
        />
      )}

      {/* Visually hidden semantic heading for search engine crawlers */}
      <h1 style={{ display: 'none' }}>
        Excursions, Circuits & Tours Guidés au Maroc
      </h1>

      {/* Render Tours Layout View Component */}
      <ToursView listingData={listingData} />
    </MainLayout>
  );
}
