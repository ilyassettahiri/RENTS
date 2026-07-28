import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ActivitiesView from 'src/sections/activities-list/activities-list-view';
import Script from 'next/script';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Configuration des Villes Principales pour les Activités ---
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

function generateCityActivitiesListItems(cities) {
  return cities.map((city, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': `Activités et excursions à ${city.name}`,
    'url': `${SITE_URL}/fr/activities/${city.url}`,
  }));
}

function cleanText(html, maxLength = 160) {
  if (!html) return '';
  const plain = html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

function generateDynamicActivitiesItemList(listingData) {
  if (!listingData?.data || !Array.isArray(listingData.data) || listingData.data.length === 0) {
    return generateCityActivitiesListItems(topCitiesInMorocco);
  }

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  return listingData.data.map((item, index) => {
    const attr = item?.attributes || item || {};
    const title = attr.title || 'Activité au Maroc';
    const slug = attr.url || '';
    const city = attr.city || 'morocco';
    const category = attr.category || 'activities';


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
  title: 'Activités & Excursions au Maroc - Expériences Inoubliables | Rents.ma',
  description:
    'Découvrez et réservez les meilleures activités, excursions et aventures au Maroc sur Rents.ma. Circuits en quad, surf, montgolfière et plus avec des prestataires certifiés.',
  keywords:
    'Activités au Maroc, excursions Maroc, aventures Maroc, quad désert Maroc, surf Taghazout, montgolfière Marrakech, loisirs Maroc, Rents.ma',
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
    url: `${SITE_URL}/fr/activities`,
    siteName: 'Rents.ma',
    title: 'Activités & Excursions au Maroc - Expériences Inoubliables | Rents.ma',
    description:
      'Explorez les meilleures activités au Maroc. Choisissez parmi une sélection d’expériences uniques et réservez en toute confiance avec nos prestataires locaux vérifiés.',
    images: [
      {
        url: DEFAULT_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Activités et Excursions au Maroc – Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Activités & Excursions au Maroc | Rents.ma',
    description:
      'Découvrez et réservez vos activités au Maroc : quad, surf, randonnées, visites guidées et aventures sur Rents.ma.',
    images: [DEFAULT_IMAGE],
  },
  alternates: {
    canonical: `${SITE_URL}/fr/activities`,
    languages: {
      en: `${SITE_URL}/en/activities`,
      fr: `${SITE_URL}/fr/activities`,
      'x-default': `${SITE_URL}/en/activities`,
    },
  },
};

// --- Composant Page ---
export default async function ActivitiesPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Activités', 'item': `${SITE_URL}/fr/activities` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'Comment réserver une activité ou excursion au Maroc sur Rents.ma ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Naviguez parmi nos propositions d’activités par ville ou thématique, sélectionnez l’offre qui vous convient, puis contactez directement le prestataire vérifié sur Rents.ma.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Quelles sont les activités les plus populaires au Maroc ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Les activités les plus recherchées comprennent les circuits en quad et dromadaire dans le désert, les cours de surf à Taghazout et Agadir, la montgolfière à Marrakech et les visites culturelles guidées.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Les prestataires d’activités sur Rents.ma sont-ils certifiés ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Oui, Rents.ma sélectionne des professionnels et guides locaux expérimentés à travers tout le Maroc pour assurer sécurité, authenticité et satisfaction.',
        },
      },
    ],
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/activitie/search?page=1`;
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
      throw new Error(`Erreur lors du chargement des activités: ${response.status}`);
    }

    const listingData = await response.json();
    const itemListElements = generateDynamicActivitiesItemList(listingData);

    const webPageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE_URL}/fr/activities/#webpage`,
      'name': 'Activités et Excursions au Maroc | Rents.ma',
      'url': `${SITE_URL}/fr/activities`,
      'description':
        'Découvrez et réservez les meilleures activités, excursions et loisirs au Maroc avec des prestataires locaux vérifiés.',
      'mainEntity': {
        '@type': 'ItemList',
        'numberOfItems': itemListElements.length,
        'itemListElement': itemListElements,
      },
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        {/* Structured Data Scripts */}
        <Script
          type="application/ld+json"
          id="activities-webpage-structured-data"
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
          Meilleures Activités, Excursions et Expériences au Maroc
        </h1>

        <ActivitiesView listingData={listingData} />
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
          Meilleures Activités, Excursions et Expériences au Maroc
        </h1>
        <ActivitiesView listingData={null} />
      </MainLayout>
    );
  }
}
