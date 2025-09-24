import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';

import RestaurantPageView from 'src/sections/restaurant-page/restaurant-page-view';
import PropTypes from 'prop-types';

// --- Helper Functions and Constants ---
const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '');
}

// --- Deduplicated Data Fetching Function ---
async function getRestaurantData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/restaurants/${url}`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const res = await fetch(listingEndpoint, {
      method: 'GET',
      headers,
      next: { revalidate: 3600 }, // Caches data for 1 hour
    });

    if (!res.ok) {
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Failed to fetch restaurant data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const restaurantData = await getRestaurantData(url);
  const displayCity = city === 'morocco' ? 'Morocco' : city;

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Best ${type} Restaurant in ${displayCity} - Top Dining on Rents.ma`;
  let listingDescription = `Explore the finest ${type} restaurant in ${displayCity}. Discover top-rated dining experiences and book your next meal with trusted listings on Rents.ma, the largest rental marketplace in Morocco.`;

  if (restaurantData?.data?.attributes) {
    const attributes = restaurantData.data.attributes;
    listingTitle = attributes.title || listingTitle;
    const plainDescription = stripHtmlTags(attributes.description || '');
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;
    if (attributes.picture) {
      listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}`;
    }
  }

  return {
    title: `${listingTitle}`,
    description: listingDescription,
    keywords: `Best ${type} restaurant in ${displayCity}, Top dining in ${displayCity}, ${type} cuisine in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/restaurants/${city}/${type}/${url}`,
      title: `${listingTitle}`,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: `${listingTitle}` }],
    },
    twitter: { card: 'summary_large_image', title: `${listingTitle}`, description: listingDescription, image: listingPicture },
    alternates: {
      canonical: `https://rents.ma/en/restaurants/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/restaurants/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/restaurants/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/restaurants/${city}/${type}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function RestaurantPage({ params }) {
  const { city, type, url } = params;

  const enhancedParams = {
    ...params,
    category: params.category || 'restaurants',
  };

  const serviceData = await getRestaurantData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes;
  const displayCity = city === 'morocco' ? 'Morocco' : city;

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.title || `A fine ${type} restaurant`;
  const listingDescription = stripHtmlTags(attributes.description) || `Discover this dining experience.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const seoH2 = `Experience the Best ${type} Cuisine in ${displayCity}`;

  const restaurantSchema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": listingTitle,
    "description": listingDescription.substring(0, 250),
    "image": listingPicture,
    "servesCuisine": type,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": attributes.address || "Address not provided",
      "addressLocality": attributes.city || city,
      "postalCode": attributes.zip || "",
      "addressCountry": "MA",
    },
    "telephone": attributes.phone ? `+212${attributes.phone}` : undefined,
    "priceRange": attributes.price ? "$$" : undefined, // Example logic, adjust as needed
    "aggregateRating": { // Example values
      "@type": "AggregateRating",
      "ratingValue": "4.5",
      "reviewCount": "250"
    },
    "url": `https://rents.ma/en/restaurants/${city}/${type}/${url}`,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://rents.ma/en" },
      { "@type": "ListItem", "position": 2, "name": "Restaurants", "item": `https://rents.ma/en/restaurants` },
      { "@type": "ListItem", "position": 3, "name": displayCity, "item": `https://rents.ma/en/restaurants/${city}` },
      { "@type": "ListItem", "position": 4, "name": type, "item": `https://rents.ma/en/restaurants/${city}/${type}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/en/restaurants/${city}/${type}/${url}` },
    ],
  };
  // Note: The LocalBusiness schema is redundant when a detailed Restaurant schema is present, but kept for consistency if desired.
  // --- End of SEO & Schema Variable Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script id="restaurant-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Visually Hidden Semantic HTML for SEO */}
      <article style={visuallyHidden}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{listingDescription}</p>
      </article>

      <RestaurantPageView params={enhancedParams} serviceData={serviceData} />
    </MainLayout>
  );
}

RestaurantPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    category: PropTypes.string,
  }).isRequired,
};
