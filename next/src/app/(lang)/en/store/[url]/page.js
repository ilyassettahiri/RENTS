import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers'; // Imported for server-side auth checking
import StoreView from 'src/sections/store/store-view';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Helper Functions and Constants ---
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, '');
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getStoreData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/stores/${url}`;

  // Read token directly on the server to adapt cache behavior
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

  // Your logic: condition caching state based on identity profile context
  if (authToken) {
    fetchOptions.cache = 'no-store'; // Authenticated users bypass local framework cache
  } else {
    fetchOptions.next = { revalidate: 3600 }; // Unauthenticated traffic safely retained for 1 hour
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

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `${url} Store - Rents.ma | Discover Trusted Businesses`;
  let listingDescription = `Explore the ${url} store on Rents.ma. Discover trusted rentals for cars, properties, equipment, and more from the largest rental marketplace in Morocco.`;

  if (storeData?.data?.attributes) {
    const attributes = storeData.data.attributes;
    listingTitle = attributes.name || listingTitle;
    const plainDescription = stripHtmlTags(attributes.description || '');
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;
    if (attributes.picture) {
      listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${attributes.picture}`;
    }
  }

  return {
    title: `${listingTitle} | Rents.ma`,
    description: listingDescription,
    keywords: `${url} store, Trusted businesses, Rental services, ${url} rentals`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/store/${url}`,
      title: `${listingTitle} | Rents.ma`,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: `${listingTitle}` }],
    },
    twitter: { card: 'summary_large_image', title: `${listingTitle} | Rents.ma`, description: listingDescription, image: listingPicture },
    alternates: {
      canonical: `https://rents.ma/store/${url}`,
      languages: {
        en: `https://rents.ma/en/store/${url}`,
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

  const attributes = storeData.data.attributes;

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.name || `${url} Store`;
  const listingDescription = stripHtmlTags(attributes.description) || `Discover products and services from ${listingTitle}.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${attributes.picture}` : null;

  const seoH2 = `All Rentals and Services from ${listingTitle}`;

  const storeSchema = {
    "@context": "https://schema.org",
    "@type": "Store",
    "name": listingTitle,
    "description": listingDescription.substring(0, 250),
    "image": listingPicture,
    "url": `https://rents.ma/store/${url}`,
    "telephone": attributes.phone ? `+212${attributes.phone}` : undefined,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": attributes.address || "Address not provided",
      "addressLocality": attributes.city || "",
      "postalCode": attributes.zip || "",
      "addressCountry": "MA",
    },
    "priceRange": "$$",
  };

  const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://rents.ma/en" },
        { "@type": "ListItem", "position": 2, "name": "Stores", "item": `https://rents.ma/en/stores` },
        { "@type": "ListItem", "position": 3, "name": listingTitle, "item": `https://rents.ma/store/${url}` },
      ],
  };

  return (
    <MainLayout>
      {/* JSON-LD Schemas */}
      <Script id="store-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Semantic HTML for SEO */}
      <article style={{ display: 'none' }}>
        <h1>{listingTitle}</h1>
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
