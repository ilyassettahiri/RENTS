import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import StoreView from 'src/sections/store/store-view';
import PropTypes from 'prop-types';
import Script from 'next/script';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Helper Functions ---
function cleanText(text, maxLength = 160) {
  if (!text) return '';
  const plain = text.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

function buildImageUrl(picturePath) {
  if (!picturePath) return DEFAULT_IMAGE;
  if (picturePath.startsWith('http')) return picturePath;
  const baseUrl = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || '';
  return `${baseUrl}${picturePath}`;
}

function formatPhone(phone) {
  if (!phone) return undefined;
  const cleaned = phone.replace(/\s+/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.startsWith('0')) return `+212${cleaned.substring(1)}`;
  return `+212${cleaned}`;
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getStoreData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/stores/${url}`;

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
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      return null;
    }
    return res.json();
  } catch (error) {
    console.error('Failed to fetch store data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { url } = params;
  const storeData = await getStoreData(url);

  let listingPicture = DEFAULT_IMAGE;
  let listingTitle = `Boutique ${url} | Agence & Magasin de Location | Rents.ma`;
  let listingDescription = `Explorez la boutique ${url} sur Rents.ma. Retrouvez des véhicules, équipements et annonces de location vérifiées au Maroc.`;

  if (storeData?.data?.attributes) {
    const attributes = storeData.data.attributes;
    const storeName = attributes.name || url;
    listingTitle = `${storeName} - Agence de Location & Boutique | Rents.ma`;

    if (attributes.description) {
      listingDescription = cleanText(attributes.description, 160);
    }

    if (attributes.picture) {
      listingPicture = buildImageUrl(attributes.picture);
    }
  }

  return {
    title: listingTitle,
    description: listingDescription,
    keywords: `Magasin ${url}, boutique ${url}, agence de location ${url}, louer chez ${url}, partenaire Rents.ma, location Maroc`,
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
      url: `${SITE_URL}/fr/store/${url}`,
      siteName: 'Rents.ma',
      title: listingTitle,
      description: listingDescription,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: listingTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: listingTitle,
      description: listingDescription,
      images: [listingPicture],
    },
    alternates: {
      canonical: `${SITE_URL}/fr/store/${url}`,
      languages: {
        en: `${SITE_URL}/en/store/${url}`,
        fr: `${SITE_URL}/fr/store/${url}`,
        'x-default': `${SITE_URL}/en/store/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function StorePage({ params }) {
  const { url } = params;
  const storeData = await getStoreData(url);

  if (!storeData || !storeData.data) {
    notFound();
  }

  const attributes = storeData.data.attributes || {};

  const storeName = attributes.name || `Magasin ${url}`;
  const rawDescription = attributes.description || `Découvrez toutes les offres et annonces de location de ${storeName} sur Rents.ma.`;
  const cleanDescription = cleanText(rawDescription, 250);
  const storePicture = buildImageUrl(attributes.picture);

  const seoH2 = `Toutes les annonces de location et services de ${storeName}`;

  const storeSchema = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': `${SITE_URL}/fr/store/${url}/#store`,
    'name': storeName,
    'description': cleanDescription,
    'image': storePicture,
    'url': `${SITE_URL}/fr/store/${url}`,
    'telephone': formatPhone(attributes.phone),
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': attributes.address || 'Maroc',
      'addressLocality': attributes.city || 'Maroc',
      'postalCode': attributes.zip || '30000',
      'addressCountry': 'MA',
    },
    'priceRange': 'MAD',
    'areaServed': {
      '@type': 'Country',
      'name': 'Morocco',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Boutiques', 'item': `${SITE_URL}/fr/stores` },
      { '@type': 'ListItem', 'position': 3, 'name': storeName, 'item': `${SITE_URL}/fr/store/${url}` },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/fr/store/${url}/#webpage`,
    'name': `${storeName} | Rents.ma`,
    'url': `${SITE_URL}/fr/store/${url}`,
    'description': cleanDescription,
  };

  return (
    <MainLayout>
      {/* JSON-LD Schemas */}
      <Script
        id="webpage-store-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <Script
        id="store-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }}
      />
      <Script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Visually Hidden Semantic HTML Content for Search Engine Crawlers */}
      <article style={{ display: 'none' }}>
        <h1>{storeName}</h1>
        <h2>{seoH2}</h2>
        <p>{cleanDescription}</p>
      </article>

      <StoreView params={params} storeData={storeData} />
    </MainLayout>
  );
}

StorePage.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
};
