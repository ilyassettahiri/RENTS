import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import HomeViewCategory from 'src/sections/home/home-view-category';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Helper Functions and Constants ---
function formatCityName(city) {
  if (!city) return 'Tout le Maroc';
  if (city.toLowerCase() === 'morocco' || city.toLowerCase() === 'maroc') return 'Tout le Maroc';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

const categoryTranslationsFr = {
  activities: 'Activités',
  apartments: 'Appartements',
  cars: 'Voitures',
  motorcycles: 'Motos',
  surf: 'Matériel de Surf',
  transportation: 'Transports',
  bicycles: 'Vélos',
  villas: 'Villas',
  boats: 'Bateaux',
  'airport-taxis': 'Taxis Aéroport',
  riads: 'Riads',
  scooters: 'Scooters',
  caravans: 'Camping-cars & Caravanes',
  tours: 'Tours & Excursions',
};

const pluralCategoryMap = {
  car: 'cars',
  villa: 'villas',
  apartment: 'apartments',
  motorcycle: 'motorcycles',
  surf: 'surf',
  transportation: 'transportation',
  bicycle: 'bicycles',
  boat: 'boats',
  'airport-taxi': 'airport-taxis',
  riad: 'riads',
  scooter: 'scooters',
  caravan: 'caravans',
  tour: 'tours',
};

function getCategoryInfo(rawCategory) {
  const singular = (rawCategory || '').replace(/-rentals$/, '');
  const categoryKey = pluralCategoryMap[singular] || singular;
  const translatedCategory =
    categoryTranslationsFr[categoryKey] ||
    categoryKey.charAt(0).toUpperCase() + categoryKey.slice(1);

  return { singular, categoryKey, translatedCategory };
}

function cleanText(html, maxLength = 150) {
  if (!html) return '';
  const plain = html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

function generateItemListStructuredData(listingData, city, categoryKey) {
  if (!listingData?.data || !Array.isArray(listingData.data) || listingData.data.length === 0) {
    return null;
  }

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  const itemList = listingData.data.map((listing, index) => {
    const attributes = listing?.attributes || listing || {};
    const {
      title = 'Annonce de location',
      url = '',
      picture = null,
      price = '0',
      description = '',
      currency = 'MAD',
    } = attributes;

    const rawPicture = picture || 'https://rents.ma/android-chrome-512x512.png';

    const absoluteImage = rawPicture.startsWith('http')
      ? rawPicture
      : `${imageBaseUrl}${rawPicture}`;

    const itemUrl = `https://rents.ma/fr/${city}/${categoryKey}/${categoryKey}-for-rent/${url}`;

    return {
      '@type': 'ListItem',
      'position': index + 1,
      'item': {
        '@type': 'Product',
        'name': title,
        'description': cleanText(description, 160),
        'image': absoluteImage,
        'url': itemUrl,
        'offers': {
          '@type': 'Offer',
          'priceCurrency': currency || 'MAD',
          'price': String(price),
          'availability': 'https://schema.org/InStock',
          'url': itemUrl,
        },
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': `Listings for ${categoryKey} in ${city}`,
    'numberOfItems': itemList.length,
    'itemListElement': itemList,
  };
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, category: rawCategory } = params;
  const { singular, categoryKey, translatedCategory } = getCategoryInfo(rawCategory);
  const displayCity = formatCityName(city);

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL || 'https://rents.ma'}/categoriescover/${categoryKey}.jpg`;
  const pageUrl = `https://rents.ma/fr/${city}/${singular}-rentals`;

  const metaTitle = `Location ${translatedCategory} à ${displayCity} | Offres & Prix - Rents.ma`;
  const metaDescription = `Trouvez et louez des ${translatedCategory.toLowerCase()} à ${displayCity} sur Rents.ma. Des annonces vérifiées, de meilleurs prix et des loueurs de confiance.`;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: `Location ${translatedCategory} ${displayCity}, ${translatedCategory} à louer ${displayCity}, louer ${translatedCategory} ${displayCity}, Rents.ma`,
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
          url: categoryImage,
          width: 1200,
          height: 630,
          alt: `Location ${translatedCategory} à ${displayCity} – Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: [categoryImage],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        en: `https://rents.ma/en/${city}/${singular}-rentals`,
        fr: pageUrl,
        'x-default': `https://rents.ma/en/${city}/${singular}-rentals`,
      },
    },
  };
}

// --- Page Component ---
export default async function HomeCategoryPage({ params }) {
  const { city, category: rawCategory } = params;
  const { singular, categoryKey, translatedCategory } = getCategoryInfo(rawCategory);
  const displayCity = formatCityName(city);

  const pageUrl = `https://rents.ma/fr/${city}/${singular}-rentals`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': 'https://rents.ma/fr' },
      { '@type': 'ListItem', 'position': 2, 'name': displayCity, 'item': `https://rents.ma/fr/${city}` },
      { '@type': 'ListItem', 'position': 3, 'name': translatedCategory, 'item': pageUrl },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `Comment réserver pour ${translatedCategory.toLowerCase()} à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Parcourez les offres de ${translatedCategory.toLowerCase()} à ${displayCity}, sélectionnez vos dates et contactez directement le loueur vérifié sur Rents.ma.`,
        },
      },
      {
        '@type': 'Question',
        'name': `Quels sont les documents requis pour louer à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Pour les véhicules, un permis de conduire valide et une pièce d'identité sont demandés. Pour les logements ou équipements, une pièce d'identité suffit.`,
        },
      },
      {
        '@type': 'Question',
        'name': `Une caution est-elle nécessaire pour la location de ${translatedCategory.toLowerCase()} à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Selon le loueur, une caution restituable peut être demandée au moment de la prise en charge du bien et vous sera remboursée à la fin de la location.`,
        },
      },
    ],
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}/${categoryKey}?page=1`;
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
      throw new Error(`Failed to fetch dataset: ${response.status}`);
    }

    const listingData = await response.json();
    const itemListStructuredData = generateItemListStructuredData(listingData, city, categoryKey);

    const webPageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${pageUrl}/#webpage`,
      'name': `Location ${translatedCategory} à ${displayCity} | Rents.ma`,
      'url': pageUrl,
      'description': `Location de ${translatedCategory.toLowerCase()} à ${displayCity} sur Rents.ma. Comparez les annonces de loueurs vérifiés.`,
      'mainEntity': itemListStructuredData || {
        '@type': 'ItemList',
        'name': `${translatedCategory} à ${displayCity}`,
        'itemListElement': [],
      },
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        {/* JSON-LD Schemas */}
        <Script
          type="application/ld+json"
          id="category-page-webpage-schema"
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

        {itemListStructuredData && (
          <Script
            type="application/ld+json"
            id="itemlist-structured-data"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }}
          />
        )}

        {/* Visually Hidden Heading for Search Engine Outline Parity */}
        <h1 style={{ display: 'none' }}>
          {`Location de ${translatedCategory} à ${displayCity}`}
        </h1>

        <HomeViewCategory listingData={listingData} params={params} category={categoryKey} />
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
          {`Location de ${translatedCategory} à ${displayCity}`}
        </h1>
        <HomeViewCategory params={params} listingData={null} category={categoryKey} />
      </MainLayout>
    );
  }
}

HomeCategoryPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};
