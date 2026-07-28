import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ExcursionsView from 'src/sections/excursions-list/excursions-list-view';
import Script from 'next/script';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Configuration des Villes Principales pour les Excursions ---
const topCitiesInMorocco = [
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

function generateCityExcursionsListItems(cities) {
  return cities.map((city, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': `Excursions et circuits à ${city.name}`,
    'url': `${SITE_URL}/fr/excursions/${city.url}`,
  }));
}

function cleanText(html, maxLength = 160) {
  if (!html) return '';
  const plain = html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

function generateDynamicExcursionsItemList(listingData) {
  if (!listingData?.data || !Array.isArray(listingData.data) || listingData.data.length === 0) {
    return generateCityExcursionsListItems(topCitiesInMorocco);
  }

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  return listingData.data.map((item, index) => {
    const attr = item?.attributes || item || {};
    const title = attr.title || 'Excursion au Maroc';
    const slug = attr.url || '';
    const city = attr.city || 'morocco';
    const category = attr.category || 'excursions';

    const rawPicture = attr.picture || DEFAULT_IMAGE;

    const picture = rawPicture.startsWith('http')
      ? rawPicture
      : `${imageBaseUrl}${rawPicture}`;


    return {
      '@type': 'ListItem',
      'position': index + 1,
      'item': {
        '@type': 'Thing',
        'name': title,
        'description': cleanText(attr.description || '', 160),
        'image': picture,
        'url': `${SITE_URL}/fr/${city}/${category}/${slug}`,
      },
    };
  });
}

// --- Métadonnées Statiques Améliorées ---
export const metadata = {
  title: 'Excursions & Circuits Guidés au Maroc - Sorties d’une Journée | Rents.ma',
  description:
    'Découvrez et réservez les meilleures excursions, circuits guidés et journées découverte au Maroc sur Rents.ma. Désert de Merzouga, Vallée de l’Ourika, cascades d’Ouzoud et plus.',
  keywords:
    'Excursions au Maroc, circuits guidés Maroc, désert Merzouga, journée Ouzoud, excursion Ourika, visites touristiques Maroc, Rents.ma excursions',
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
    url: `${SITE_URL}/fr/excursions`,
    siteName: 'Rents.ma',
    title: 'Excursions & Circuits Guidés au Maroc | Rents.ma',
    description:
      'Explorez des excursions fiables et des circuits guidés au Maroc. Contactez directement les organisateurs locaux de confiance sur Rents.ma.',
    images: [
      {
        url: DEFAULT_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Excursions et Circuits Guidés au Maroc – Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Excursions & Circuits Guidés au Maroc | Rents.ma',
    description:
      'Découvrez et réservez vos excursions au Maroc : circuits dans le désert, sorties en montagne, randonnées et visites guidées.',
    images: [DEFAULT_IMAGE],
  },
  alternates: {
    canonical: `${SITE_URL}/fr/excursions`,
    languages: {
      en: `${SITE_URL}/en/excursions`,
      fr: `${SITE_URL}/fr/excursions`,
      'x-default': `${SITE_URL}/en/excursions`,
    },
  },
};

// --- Page Component ---
export default async function ExcursionsPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Excursions', 'item': `${SITE_URL}/fr/excursions` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'Comment réserver une excursion au Maroc sur Rents.ma ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Sélectionnez la destination ou le type d’excursions qui vous intéresse, consultez les détails du circuit puis contactez directement le prestataire ou guide local vérifié sur Rents.ma.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Quelles sont les meilleures excursions d’une journée au Maroc ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Parmi les excursions les plus prisées figurent les cascades d’Ouzoud et la Vallée de l’Ourika depuis Marrakech, le désert d’Agafay, la cité fortifiée d’Essaouira et la ville bleue de Chefchaouen.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Les excursions incluent-elles le transport et un guide ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'La plupart des excursions incluent le transport aller-retour en véhicule climatisé avec chauffeur et un guide local francophone. Les détails spécifiques sont indiqués sur la fiche de chaque excursion.',
        },
      },
    ],
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/excursion/search?page=1`;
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
      throw new Error(`Failed to fetch marketplace data: ${res.status}`);
    }

    const listingData = await res.json();
    const itemListElements = generateDynamicExcursionsItemList(listingData);

    const webPageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE_URL}/fr/excursions/#webpage`,
      'name': 'Excursions et Circuits Guidés au Maroc | Rents.ma',
      'url': `${SITE_URL}/fr/excursions`,
      'description':
        'Découvrez des activités en plein air, sorties d’une journée et visites guidées authentiques au Maroc avec des guides locaux certifiés.',
      'mainEntity': {
        '@type': 'ItemList',
        'numberOfItems': itemListElements.length,
        'itemListElement': itemListElements,
      },
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="excursions-webpage-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
        />
        <Script
          type="application/ld+json"
          id="breadcrumb-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <Script
          type="application/ld+json"
          id="faq-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        {/* Visually Hidden Semantic Heading */}
        <h1 style={{ display: 'none' }}>
          Meilleures Excursions, Circuits Guidés et Journées Découverte au Maroc
        </h1>

        <ExcursionsView listingData={listingData} />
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
          Meilleures Excursions, Circuits Guidés et Journées Découverte au Maroc
        </h1>
        <ExcursionsView listingData={null} />
      </MainLayout>
    );
  }
}
