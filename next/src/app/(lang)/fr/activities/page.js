import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ActivitiesView from 'src/sections/activities-list/activities-list-view';
import Script from 'next/script';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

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
    'name': `Activités et loisirs à ${city.name}`,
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
    const title = attr.title || 'Activité inoubliable au Maroc';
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
  title: 'Activités & Expériences Inoubliables au Maroc | Rents.ma',
  description:
    'Découvrez et réservez les meilleures activités au Maroc sur Rents.ma : visites culturelles, excursions, sports nautiques et aventures en plein air.',
  keywords:
    'Activités au Maroc, expériences Maroc, loisirs Maroc, excursions Maroc, sports nautiques Maroc, visites guidées Maroc, Rents.ma activités',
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
    title: 'Activités & Expériences Inoubliables au Maroc | Rents.ma',
    description:
      'Explorez une sélection variée d’activités et d’expériences uniques au Maroc sur Rents.ma. Réservez votre prochaine aventure avec des prestataires de confiance.',
    images: [
      {
        url: DEFAULT_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Activités et Expériences au Maroc – Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Activités & Expériences Inoubliables au Maroc | Rents.ma',
    description:
      'Découvrez et réservez les meilleures activités au Maroc avec des prestataires de confiance sur Rents.ma.',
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

// --- Dynamic Data Fetching Function ---
async function getGeneralActivitiesData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/activitie/search?page=1`;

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
    console.error('Error fetching general activities data:', error);
    return null;
  }
}

// --- Page Component ---
export default async function ActivitiesPage() {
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
        'name': 'Activités',
        'item': `${SITE_URL}/fr/activities`,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'Comment réserver une activité au Maroc sur Rents.ma ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Parcourez les catégories d’activités disponibles ou filtrez par ville. Sélectionnez l\'expérience qui vous intéresse et contactez directement l\'organisateur sur Rents.ma.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Quels types d\'activités sont proposés sur Rents.ma ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Rents.ma propose une grande variété d’activités : cours de surf, excursions dans le désert, visites culturelles guidées, randonnées et activités nautiques.',
        },
      },
    ],
  };

  const listingData = await getGeneralActivitiesData();
  const itemListElements = generateDynamicActivitiesItemList(listingData);

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/fr/activities/#webpage`,
    'name': 'Activités & Expériences Inoubliables au Maroc | Rents.ma',
    'url': `${SITE_URL}/fr/activities`,
    'description':
      'Découvrez les meilleures activités et loisirs au Maroc. Réservez des expériences uniques avec des prestataires de confiance.',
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
        id="activities-page-webpage-schema"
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

      {/* Visually hidden semantic heading for search crawlers */}
      <h1 style={{ display: 'none' }}>
        Activités, Loisirs et Excursions Inoubliables au Maroc
      </h1>

      <ActivitiesView listingData={listingData} />
    </MainLayout>
  );
}
