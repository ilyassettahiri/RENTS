import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ServicesView from 'src/sections/services-list/services-list-view';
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

function generateCityServicesListItems(cities) {
  return cities.map((city, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': `Services professionnels à ${city.name}`,
    'url': `${SITE_URL}/fr/services/${city.url}`,
  }));
}

function cleanText(html, maxLength = 160) {
  if (!html) return '';
  const plain = html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

function generateDynamicServicesItemList(listingData) {
  if (!listingData?.data || !Array.isArray(listingData.data) || listingData.data.length === 0) {
    return generateCityServicesListItems(topCitiesInMorocco);
  }

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  return listingData.data.map((item, index) => {
    const attr = item?.attributes || item || {};
    const title = attr.title || 'Service professionnel au Maroc';
    const slug = attr.url || '';
    const city = attr.city || 'morocco';
    const category = attr.category || 'services';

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
  title: 'Services & Prestataires de Confiance au Maroc | Rents.ma',
  description:
    'Découvrez et réservez une large gamme de services professionnels et d’artisans au Maroc sur Rents.ma : entretien, bricolage, événements et soins à domicile.',
  keywords:
    'Services professionnels au Maroc, prestataires de confiance Maroc, artisans Maroc, service à domicile Maroc, dépannage maison, Rents.ma services',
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
    url: `${SITE_URL}/fr/services`,
    siteName: 'Rents.ma',
    title: 'Services & Prestataires de Confiance au Maroc | Rents.ma',
    description:
      'Trouvez des prestataires qualifiés et des professionnels certifiés partout au Maroc sur Rents.ma. Entretien, bricolage, soins et assistance.',
    images: [
      {
        url: DEFAULT_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Services et Prestataires au Maroc – Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Services & Prestataires de Confiance au Maroc | Rents.ma',
    description:
      'Trouvez des prestataires qualifiés et des professionnels certifiés partout au Maroc sur Rents.ma.',
    images: [DEFAULT_IMAGE],
  },
  alternates: {
    canonical: `${SITE_URL}/fr/services`,
    languages: {
      en: `${SITE_URL}/en/services`,
      fr: `${SITE_URL}/fr/services`,
      'x-default': `${SITE_URL}/en/services`,
    },
  },
};

// --- Dynamic Data Fetching Function ---
async function getGeneralServicesData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/service/search?page=1`;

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
    console.error('Error fetching general listing data:', error);
    return null;
  }
}

// --- Page Component ---
export default async function ServicesPage() {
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
        'name': 'Services',
        'item': `${SITE_URL}/fr/services`,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'Comment trouver un prestataire de services au Maroc sur Rents.ma ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Explorez les catégories de services disponibles ou filtrez par ville. Choisissez le prestataire qui correspond à vos besoins et contactez-le directement sur Rents.ma.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Quels types de services sont disponibles sur Rents.ma ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Rents.ma propose une large gamme de services : entretien et bricolage à domicile, organisation d’événements, soins personnels, assistance informatique, et bien d’autres.',
        },
      },
    ],
  };

  const listingData = await getGeneralServicesData();
  const itemListElements = generateDynamicServicesItemList(listingData);

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/fr/services/#webpage`,
    'name': 'Services & Prestataires de Confiance au Maroc | Rents.ma',
    'url': `${SITE_URL}/fr/services`,
    'description':
      'Découvrez des services professionnels fiables au Maroc. Connectez-vous avec des prestataires qualifiés pour tous vos besoins au quotidien.',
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
        id="services-page-webpage-schema"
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
        Prestataires de Services Professionnels et Artisans au Maroc
      </h1>

      <ServicesView listingData={listingData} />
    </MainLayout>
  );
}
