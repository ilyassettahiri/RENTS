import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';

import TourPageView from 'src/sections/tour-page/tour-page-view';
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
async function getTourData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/tours/${url}`;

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
    console.error('Failed to fetch tour data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const tourData = await getTourData(url);
  const displayCity = city === 'morocco' ? 'Morocco' : city;

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Best ${type} Tour in ${displayCity} - Top Travel Experiences on Rents.ma`;
  let listingDescription = `Explore the finest ${type} tour in ${displayCity}. Discover top-rated travel experiences and book your next journey with trusted listings on Rents.ma, the largest rental marketplace in Morocco.`;

  if (tourData?.data?.attributes) {
    const attributes = tourData.data.attributes;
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
    keywords: `Best ${type} tour in ${displayCity}, Top travel in ${displayCity}, ${type} tours in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/tours/${city}/${type}/${url}`,
      title: listingTitle,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: listingTitle }],
    },
    twitter: { card: 'summary_large_image', title: listingTitle, description: listingDescription, image: listingPicture },
    alternates: {
      canonical: `https://rents.ma/en/tours/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/tours/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/tours/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/tours/${city}/${type}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function TourPage({ params }) {
  const { city, type, url } = params;

  const enhancedParams = {
    ...params,
    category: params.category || 'tours', // Corrected category
  };

  const serviceData = await getTourData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes;
  const displayCity = city === 'morocco' ? 'Morocco' : city;

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.title || `Unforgettable ${type} Tour`;
  const listingDescription = stripHtmlTags(attributes.description) || `Discover this amazing tour experience.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const seoH2 = `Experience an amazing ${type} tour starting from ${displayCity}`;

  const tourSchema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip", // Corrected schema type
    "name": listingTitle,
    "description": listingDescription.substring(0, 250),
    "image": listingPicture,
    "touristType": type,
    "provider": {
      "@type": "Organization",
      "name": attributes.seller?.name || "Rents.ma Tours",
      "url": "https://rents.ma",
    },
    "offers": {
      "@type": "Offer",
      "price": attributes.price || "0",
      "priceCurrency": "MAD",
      "availability": "https://schema.org/InStock",
      "url": `https://rents.ma/en/tours/${city}/${type}/${url}`,
    },
    "itinerary": {
      "@type": "ItemList",
      "itemListElement": [{
        "@type": "ListItem",
        "position": 1,
        "item": { "@type": "TouristAttraction", "name": `Tour in ${displayCity}` },
      }],
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://rents.ma/en" },
      { "@type": "ListItem", "position": 2, "name": "Tours", "item": `https://rents.ma/en/tours` },
      { "@type": "ListItem", "position": 3, "name": displayCity, "item": `https://rents.ma/en/tours/${city}` },
      { "@type": "ListItem", "position": 4, "name": type, "item": `https://rents.ma/en/tours/${city}/${type}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/en/tours/${city}/${type}/${url}` },
    ],
  };
  // --- End of SEO & Schema Variable Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script id="tour-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(tourSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Visually Hidden Semantic HTML for SEO */}
      <article style={visuallyHidden}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{listingDescription}</p>
      </article>

      <TourPageView params={enhancedParams} serviceData={serviceData} />
    </MainLayout>
  );
}

TourPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    category: PropTypes.string,
  }).isRequired,
};
