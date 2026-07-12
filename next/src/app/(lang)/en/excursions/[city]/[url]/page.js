import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ExcursionPageView from 'src/sections/excursion-page/excursion-page-view';
import PropTypes from 'prop-types';

// --- Helper Functions ---
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, '');
}

// --- Context-Aware Data Fetching ---
async function getExcursionData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/excursions/${url}`;

  const authToken = cookies().get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
  };

  const fetchOptions = {
    method: 'GET',
    headers,
  };

  // Skip caching if authenticated to support live dashboard sync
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
    console.error('Failed to fetch excursion data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, url } = params;
  const type = params.type || 'guided';
  const excursionData = await getExcursionData(url);
  const displayCity = city === 'morocco' ? 'Morocco' : city;

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Book ${type} Excursion in ${displayCity} | Rents.ma`;
  let listingDescription = `Discover and book the best ${type} excursions in ${displayCity}. Find trusted tour providers and amazing experiences on Rents.ma.`;

  if (excursionData?.data?.attributes) {
    const attributes = excursionData.data.attributes;
    listingTitle = attributes.title || listingTitle;
    const plainDescription = stripHtmlTags(attributes.description || '');
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;
    if (attributes.picture) {
      listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}`;
    }
  }

  return {
    title: listingTitle,
    description: listingDescription,
    keywords: `${type} excursion in ${displayCity}, Book tours in ${displayCity}, ${displayCity} sightseeing, Tourist trips in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/excursions/${city}/${url}`,
      title: listingTitle,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: listingTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: listingTitle,
      description: listingDescription,
      image: listingPicture,
    },
    alternates: {
      canonical: `https://rents.ma/en/excursions/${city}/${url}`,
      languages: {
        en: `https://rents.ma/en/excursions/${city}/${url}`,
        fr: `https://rents.ma/fr/excursions/${city}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ExcursionPage({ params }) {
  const { city, url } = params;
  const type = params.type || 'guided';

  const enhancedParams = {
    ...params,
    type,
    category: params.category || 'excursions',
  };

  const serviceData = await getExcursionData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes;
  const displayCity = city === 'morocco' ? 'Morocco' : city;

  const listingTitle = attributes.title || `Excursion in ${displayCity}`;
  const listingDescription = stripHtmlTags(attributes.description) || `Discover this excursion in ${displayCity}.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const excursionSchema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "name": listingTitle,
    "description": listingDescription.substring(0, 250),
    "image": listingPicture,
    "touristType": type,
    "provider": {
      "@type": "Organization",
      "name": attributes.seller?.name || "RENTS.ma",
      "url": "https://rents.ma",
    },
    "offers": {
      "@type": "Offer",
      "price": attributes.price || "0",
      "priceCurrency": "MAD",
      "availability": "https://schema.org/InStock",
      "url": `https://rents.ma/en/excursions/${city}/${url}`,
    },
    "itinerary": {
      "@type": "ItemList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "item": {
            "@type": "TouristAttraction",
            "name": `Departure from ${displayCity}`,
          },
        },
      ],
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://rents.ma/en" },
      { "@type": "ListItem", "position": 2, "name": "Excursions", "item": "https://rents.ma/en/excursions" },
      { "@type": "ListItem", "position": 3, "name": displayCity, "item": `https://rents.ma/en/excursions/${city}` },
      { "@type": "ListItem", "position": 4, "name": type, "item": `https://rents.ma/en/excursions/${city}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/en/excursions/${city}/${url}` },
    ],
  };

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": attributes.seller?.name || "RENTS.ma",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": attributes.address || "No Address Provided",
      "addressLocality": attributes.city || city,
      "postalCode": attributes.zip || "No Postal Code",
      "addressCountry": "MA",
    },
    "url": `https://rents.ma/en/excursions/${city}/${url}`,
    "telephone": attributes.phone ? `+212${attributes.phone}` : "",
  };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script id="excursion-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(excursionSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Script id="local-business-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />

      {/* Semantic DOM Heading Structure for Indexing bots */}
      <h1 style={{ display: 'none' }}>{listingTitle}</h1>

      <ExcursionPageView params={enhancedParams} serviceData={serviceData} />
    </MainLayout>
  );
}

ExcursionPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    type: PropTypes.string,
    category: PropTypes.string,
  }).isRequired,
};
