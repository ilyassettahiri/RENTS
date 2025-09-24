import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';

import ActivitiePageView from 'src/sections/activitie-page/activitie-page-view';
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
async function getActivityData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/activities/${url}`;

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
      next: { revalidate: 3600 }, // Caches the data for 1 hour
    });

    if (!res.ok) {
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Failed to fetch activity data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const activityData = await getActivityData(url);

  const displayCity = city === 'morocco' ? 'Morocco' : city;

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Best ${type} Activity in ${displayCity} - Top Experiences on Rents.ma`;
  let listingDescription = `Explore the finest ${type} activity in ${displayCity}. Discover top-rated experiences and book your next adventure on Rents.ma.`;

  if (activityData?.data?.attributes) {
    const attributes = activityData.data.attributes;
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
    keywords: `Best ${type} activity in ${displayCity}, Top experiences in ${displayCity}, ${type} tours in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/activities/${city}/${type}/${url}`,
      title: `${listingTitle}`,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: `${listingTitle}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${listingTitle}`,
      description: listingDescription,
      image: listingPicture,
    },
    alternates: {
      canonical: `https://rents.ma/en/activities/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/activities/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/activities/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/activities/${city}/${type}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ActivitiePage({ params }) {
  const { city, type, url } = params;

  const enhancedParams = {
    ...params,
    category: params.category || 'activities',
  };

  const serviceData = await getActivityData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes;
  const displayCity = city === 'morocco' ? 'Morocco' : city;

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.title || `Activity in ${displayCity}`;
  const listingDescription = stripHtmlTags(attributes.description) || `Discover this activity in ${displayCity}.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const seoH2 = `Explore ${type} in ${displayCity}: An Unforgettable Experience`;

  const activitySchema = {
    "@context": "https://schema.org",
    "@type": "Event", // Using "Event" for bookable activities
    "name": listingTitle,
    "description": listingDescription.substring(0, 250),
    "image": listingPicture,
    "startDate": new Date().toISOString(),
    "endDate": "2026-12-31T23:59:59Z",
    "location": {
      "@type": "Place",
      "name": displayCity,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": attributes.city || city,
        "addressCountry": "MA",
      },
    },
    "offers": {
      "@type": "Offer",
      "url": `https://rents.ma/en/activities/${city}/${type}/${url}`,
      "price": attributes.price || "0",
      "priceCurrency": "MAD",
      "availability": "https://schema.org/InStock",
      "validFrom": new Date().toISOString(),
    },
    "organizer": {
      "@type": "Organization",
      "name": attributes.seller?.name || "RENTS.ma",
      "url": "https://rents.ma",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://rents.ma/en" },
      { "@type": "ListItem", "position": 2, "name": "Activities", "item": "https://rents.ma/en/activities" },
      { "@type": "ListItem", "position": 3, "name": displayCity, "item": `https://rents.ma/en/activities/${city}` },
      { "@type": "ListItem", "position": 4, "name": type, "item": `https://rents.ma/en/activities/${city}/${type}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/en/activities/${city}/${type}/${url}` },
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
    "url": `https://rents.ma/en/activities/${city}/${type}/${url}`,
    "telephone": attributes.phone ? `+212${attributes.phone}` : "",
  };
  // --- End of SEO & Schema Variable Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script id="activity-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(activitySchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Script id="local-business-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />

      {/* Visually Hidden Semantic HTML for SEO */}
      <article style={visuallyHidden}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{listingDescription}</p>
      </article>

      <ActivitiePageView params={enhancedParams} serviceData={serviceData} />
    </MainLayout>
  );
}

ActivitiePage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    category: PropTypes.string,
  }).isRequired,
};
