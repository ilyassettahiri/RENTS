import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import TourPageView from 'src/sections/tour-page/tour-page-view';
import PropTypes from 'prop-types';

// --- Helper Functions and Constants ---
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '');
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getTourData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/tours/${url}`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
    },
  };

  // Condition caching execution state based on identity profile context
  if (authToken) {
    // Authenticated users bypass local framework cache definitions entirely
    fetchOptions.cache = 'no-store';
  } else {
    // Unauthenticated traffic is safely retained on 1-hour intervals
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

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
  const { city, url } = params;
  const tourData = await getTourData(url);
  const displayCity = city === 'morocco' ? 'tout le Maroc' : city.charAt(0).toUpperCase() + city.slice(1);

  // Safely grab category type from database properties since it is not part of the route path
  const tourType = tourData?.data?.attributes?.type || 'Guidé';

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Meilleur Circuit ${tourType} à ${displayCity} - Expériences sur Rents.ma`;
  let listingDescription = `Découvrez les meilleurs circuits ${tourType} à ${displayCity}. Réservez votre prochaine aventure avec des annonces de confiance sur Rents.ma.`;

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
    keywords: `Circuit ${tourType} à ${displayCity}, Tours ${tourType} à ${displayCity}, Meilleurs circuits à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/tours/${city}/${url}`,
      title: listingTitle,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: listingTitle }],
    },
    twitter: { card: 'summary_large_image', title: listingTitle, description: listingDescription, image: listingPicture },
    alternates: {
      canonical: `https://rents.ma/fr/tours/${city}/${url}`,
      languages: {
        en: `https://rents.ma/en/tours/${city}/${url}`,
        fr: `https://rents.ma/fr/tours/${city}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function TourPage({ params }) {
  const { city, url } = params;
  const serviceData = await getTourData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes;
  const displayCity = city === 'morocco' ? 'tout le Maroc' : city.charAt(0).toUpperCase() + city.slice(1);
  const tourType = attributes.type || 'Guidé';

  const enhancedParams = {
    ...params,
    type: tourType,
    category: params.category || 'tours',
  };

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.title || `Circuit ${tourType} inoubliable`;
  const listingDescription = stripHtmlTags(attributes.description) || `Découvrez cette incroyable expérience de circuit.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const seoH2 = `Vivez un circuit ${tourType} exceptionnel au départ de ${displayCity}`;

  const tourSchema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "name": listingTitle,
    "description": listingDescription.substring(0, 250),
    "image": listingPicture,
    "touristType": tourType,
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
      "url": `https://rents.ma/fr/tours/${city}/${url}`,
    },
    "itinerary": {
      "@type": "ItemList",
      "itemListElement": [{
        "@type": "ListItem",
        "position": 1,
        "item": { "@type": "TouristAttraction", "name": `Circuit à ${displayCity}` },
      }],
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://rents.ma/fr" },
      { "@type": "ListItem", "position": 2, "name": "Circuits", "item": "https://rents.ma/fr/tours" },
      { "@type": "ListItem", "position": 3, "name": displayCity, "item": `https://rents.ma/fr/tours/${city}` },
      { "@type": "ListItem", "position": 4, "name": tourType, "item": `https://rents.ma/fr/tours/${city}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/fr/tours/${city}/${url}` },
    ],
  };
  // --- End of SEO & Schema Variable Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script id="tour-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(tourSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Visually Hidden Semantic HTML for SEO Optimizations */}
      <article style={{ display: 'none' }}>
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
    url: PropTypes.string.isRequired,
    category: PropTypes.string,
  }).isRequired,
};
