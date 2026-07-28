import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ServicesListViewCity from 'src/sections/services-list/services-list-view-city';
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
    const title = attr.title || `Service professionnel à ${displayCity}`;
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
        'description': cleanText(attr.description || `Service professionnel à ${displayCity} disponible sur Rents.ma`),
        'image': picture,
        'offers': {
          '@type': 'Offer',
          'priceCurrency': 'MAD',
          'price': price,
          'availability': 'https://schema.org/InStock',
          'url': `${SITE_URL}/fr/services/${city}/${urlSlug}`,
        },
        'url': `${SITE_URL}/fr/services/${city}/${urlSlug}`,
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': `Services professionnels et prestataires à ${displayCity}`,
    'itemListElement': itemList,
  };
}

// --- Dynamic Data Fetching Function ---
async function getServicesData(city) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchservice/${city}?page=1`;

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
    console.error('Error fetching listing data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);

  const title = `Services Professionnels & Prestataires à ${displayCity} | Rents.ma`;
  const description = `Trouvez et contactez des professionnels qualifiés à ${displayCity} sur Rents.ma. Artisans, entretien, bricolage, événements et services à domicile certifiés.`;

  return {
    title,
    description,
    keywords: `Services professionnels à ${displayCity}, artisans ${displayCity}, prestataires de services ${displayCity}, dépannage ${displayCity}, Rents.ma services ${displayCity}`,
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
      url: `${SITE_URL}/fr/services/${city}`,
      siteName: 'Rents.ma',
      title,
      description,
      images: [
        {
          url: DEFAULT_IMAGE,
          width: 1200,
          height: 630,
          alt: `Services Professionnels à ${displayCity} - Rents.ma`,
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
      canonical: `${SITE_URL}/fr/services/${city}`,
      languages: {
        en: `${SITE_URL}/en/services/${city}`,
        fr: `${SITE_URL}/fr/services/${city}`,
        'x-default': `${SITE_URL}/en/services/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ServicesPageCity({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Services', 'item': `${SITE_URL}/fr/services` },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `${SITE_URL}/fr/services/${city}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `Quels types de services sont disponibles à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `À ${displayCity}, vous trouverez des prestataires qualifiés pour l'entretien ménager, le bricolage, la réparation automobile, l'organisation d'événements, le traiteur et d'autres services à domicile.`,
        },
      },
      {
        '@type': 'Question',
        'name': `Comment contacter un prestataire de services à ${displayCity} sur Rents.ma ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Consultez les offres de services à ${displayCity}, puis entrez directement en contact avec l'artisan ou l'entreprise partenaire sur Rents.ma.`,
        },
      },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/fr/services/${city}/#webpage`,
    'name': `Services Professionnels à ${displayCity} | Rents.ma`,
    'url': `${SITE_URL}/fr/services/${city}`,
    'description': `Découvrez des prestataires de services fiables et qualifiés à ${displayCity}. Contactez directement les artisans et professionnels locaux.`,
  };

  const listingData = await getServicesData(city);
  const itemListStructuredData = generateItemListStructuredData(listingData, city, displayCity);

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Structured Data Scripts */}
      <Script
        type="application/ld+json"
        id="services-city-webpage-structured-data"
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
        {`Prestataires et Services Professionnels à ${displayCity}`}
      </h1>

      <ServicesListViewCity listingData={listingData} params={params} />
    </MainLayout>
  );
}

ServicesPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
