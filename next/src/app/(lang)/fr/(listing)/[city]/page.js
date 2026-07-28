import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import HomeViewCity from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Helper Functions and Constants ---
function formatCityName(city) {
  if (!city) return 'Maroc';
  if (city.toLowerCase() === 'morocco' || city.toLowerCase() === 'maroc') return 'Maroc';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

const categories = [
  { value: 'apartment', label: 'Appartements' },
  { value: 'car', label: 'Voitures' },
  { value: 'scooter', label: 'Scooters' },
  { value: 'motorcycle', label: 'Motos' },
  { value: 'surf', label: 'Matériel de Surf' },
  { value: 'transportation', label: 'Transports & Transferts' },
  { value: 'bicycle', label: 'Vélos' },
  { value: 'villa', label: 'Villas' },
  { value: 'boat', label: 'Bateaux' },
  { value: 'airport-taxi', label: 'Taxis Aéroport' },
  { value: 'riad', label: 'Riads' },
  { value: 'caravan', label: 'Camping-cars & Caravanes' },
];

const generateListItems = (categoriesList, city, displayCity) =>
  categoriesList.map((category, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': `Location de ${category.label} à ${displayCity}`,
    'url': `https://rents.ma/fr/${city}/${category.value}-rentals`,
  }));

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);
  const pageUrl = `https://rents.ma/fr/${city}`;

  const metaTitle = `Location à ${displayCity} | Voitures, Scooters, Logements & Plus - Rents.ma`;
  const metaDescription = `Trouvez et louez facilement des voitures, scooters, appartements, villas et équipements à ${displayCity} sur Rents.ma. Comparez les offres de prestataires vérifiés au Maroc.`;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: `Location ${displayCity}, location voiture ${displayCity}, location scooter ${displayCity}, location appartement ${displayCity}, riad ${displayCity}, Rents.ma`,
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
      url: pageUrl,
      siteName: 'Rents.ma',
      title: metaTitle,
      description: metaDescription,
      images: [
        {
          url: 'https://rents.ma/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Explorez les meilleures locations à ${displayCity} sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: ['https://rents.ma/android-chrome-512x512.png'],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        en: `https://rents.ma/en/${city}`,
        fr: pageUrl,
        'x-default': `https://rents.ma/en/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function HomeCityPage({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);
  const pageUrl = `https://rents.ma/fr/${city}`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': 'https://rents.ma/fr' },
      { '@type': 'ListItem', 'position': 2, 'name': displayCity, 'item': pageUrl },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `Combien coûtent les locations à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Les tarifs à ${displayCity} varient selon la catégorie : voitures dès 200 MAD/jour, scooters dès 100 MAD/jour, et appartements dès 300 MAD/nuit.`,
        },
      },
      {
        '@type': 'Question',
        'name': `Quels documents sont nécessaires pour louer à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Une pièce d’identité valide (passeport ou CINE) et un permis de conduire pour les véhicules. Une caution peut être demandée selon le loueur.`,
        },
      },
      {
        '@type': 'Question',
        'name': `Comment récupérer ma location à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Le retrait s'effectue directement auprès du prestataire : en centre-ville, à l'aéroport ou via une livraison directe à votre hébergement à ${displayCity}.`,
        },
      },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${pageUrl}/#webpage`,
    'name': `Locations à ${displayCity} | Rents.ma`,
    'url': pageUrl,
    'description': `Trouvez des voitures, scooters, appartements et matériel à louer à ${displayCity} auprès de loueurs vérifiés sur Rents.ma.`,
    'mainEntity': {
      '@type': 'ItemList',
      'name': `Catégories de location populaires à ${displayCity}`,
      'itemListElement': generateListItems(categories, city, displayCity),
    },
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}?page=1`;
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
      throw new Error(`Failed to fetch city resource: ${response.status}`);
    }

    const listingData = await response.json();

    return (
      <MainLayout headerOnDark headerColor="white">
        {/* JSON-LD Schemas */}
        <Script
          type="application/ld+json"
          id="city-page-structured-data"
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

        {/* Visually Hidden Heading for Search Engine Outline Parity */}
        <h1 style={{ display: 'none' }}>
          {`Locations à ${displayCity} | Voitures, Appartements, Scooters & Plus`}
        </h1>

        <HomeViewCity listingData={listingData} params={params} />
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
          {`Locations à ${displayCity} | Rents.ma`}
        </h1>
        <HomeViewCity params={params} listingData={null} />
      </MainLayout>
    );
  }
}

HomeCityPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
