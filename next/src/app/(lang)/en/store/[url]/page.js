import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import StoreView from 'src/sections/store/store-view';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Helper Functions and Constants ---
function stripHtmlTags(html) {
  if (!html) return '';
  return html
    .replace(/<\/?[^>]+(>|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatStoreName(name, urlSlug) {
  if (name && name.trim().length > 0) return name.trim();
  if (!urlSlug) return 'Store';
  return urlSlug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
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
      'Accept': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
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
  const attributes = storeData?.data?.attributes || storeData?.data;

  const storeName = formatStoreName(attributes?.name, url);
  const pageUrl = `https://rents.ma/en/store/${url}`;

  let listingPicture = 'https://rents.ma/android-chrome-512x512.png';
  let listingTitle = `${storeName} | Rental Store on Rents.ma`;
  let listingDescription = `Explore ${storeName} on Rents.ma. Discover trusted rental options, vehicles, equipment, and services direct from local Moroccan providers.`;

  if (attributes) {
    if (attributes.name) {
      listingTitle = `${attributes.name} | Rents.ma`;
    }

    // Priority: meta_description -> stripped description -> generated default
    const rawDescription = attributes.meta_description || attributes.description || '';
    const plainDescription = stripHtmlTags(rawDescription);
    if (plainDescription) {
      listingDescription = plainDescription.substring(0, 160).trim();
    }

    if (attributes.picture) {
      const imageBase = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || '';
      listingPicture = attributes.picture.startsWith('http')
        ? attributes.picture
        : `${imageBase}${attributes.picture}`;
    }
  }

  return {
    title: listingTitle,
    description: listingDescription,
    keywords: `${storeName}, ${storeName} rentals, Morocco rental store, Hire from ${storeName}, Rents.ma`,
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
      locale: 'en_US',
      url: pageUrl,
      siteName: 'Rents.ma',
      title: listingTitle,
      description: listingDescription,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: `${storeName} Store on Rents.ma`,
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
      canonical: pageUrl,
      languages: {
        en: pageUrl,
        fr: `https://rents.ma/fr/store/${url}`,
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

  const attributes = storeData.data.attributes || storeData.data;
  const storeName = formatStoreName(attributes.name, url);
  const pageUrl = `https://rents.ma/en/store/${url}`;

  // Prioritize meta_description over regular description
  const rawDescription = attributes.meta_description || attributes.description || '';
  const listingDescription =
    stripHtmlTags(rawDescription) || `Discover rentals, products, and services from ${storeName} on Rents.ma.`;

  const imageBase = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || '';
  const listingPicture = attributes.picture
    ? (attributes.picture.startsWith('http') ? attributes.picture : `${imageBase}${attributes.picture}`)
    : 'https://rents.ma/android-chrome-512x512.png';

  const seoH2 = `All Rentals and Services from ${storeName}`;

  const storeSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': storeName,
    'description': listingDescription.substring(0, 250),
    'image': listingPicture,
    'url': pageUrl,
    'priceRange': '$$',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': attributes.address || 'Morocco',
      'addressLocality': attributes.city || 'Morocco',
      'postalCode': attributes.zip || '',
      'addressCountry': 'MA',
    },
    'areaServed': {
      '@type': 'Country',
      'name': 'Morocco',
    },
    ...(attributes.phone && {
      'telephone': `+212${attributes.phone.replace(/^\+?212/, '')}`,
    }),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Stores', 'item': 'https://rents.ma/en/stores' },
      { '@type': 'ListItem', 'position': 3, 'name': storeName, 'item': pageUrl },
    ],
  };

  return (
    <MainLayout>
      {/* JSON-LD Schemas */}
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

      {/* Semantic HTML for SEO */}
      <article style={{ display: 'none' }}>
        <h1>{storeName}</h1>
        <h2>{seoH2}</h2>
        <p>{listingDescription}</p>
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
