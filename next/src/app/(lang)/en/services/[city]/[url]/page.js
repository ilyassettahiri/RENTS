import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ServicePageView from 'src/sections/service-page/service-page-view';
import PropTypes from 'prop-types';

// --- Helper Functions and Constants ---
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, '');
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getServiceData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/services/${url}`;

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
    console.error('Failed to fetch service data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, url } = params;
  const serviceData = await getServiceData(url);
  const displayCity = city === 'morocco' ? 'Morocco' : city.charAt(0).toUpperCase() + city.slice(1);

  // Safely grab service category type from data since it is not in the directory path
  const serviceType = serviceData?.data?.attributes?.type || 'Professional';

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Hire ${serviceType} Service in ${displayCity} | Rents.ma`;
  let listingDescription = `Looking for a reliable ${serviceType} service in ${displayCity}? Find and connect with trusted professionals on Rents.ma.`;

  if (serviceData?.data?.attributes) {
    const attributes = serviceData.data.attributes;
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
    keywords: `${serviceType} in ${displayCity}, Hire ${serviceType} in ${displayCity}, Reliable ${serviceType} services ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/services/${city}/${url}`,
      title: `${listingTitle}`,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: `${listingTitle}` }],
    },
    twitter: { card: 'summary_large_image', title: `${listingTitle}`, description: listingDescription, image: listingPicture },
    alternates: {
      canonical: `https://rents.ma/en/services/${city}/${url}`,
      languages: {
        en: `https://rents.ma/en/services/${city}/${url}`,
        fr: `https://rents.ma/fr/services/${city}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ServicePage({ params }) {
  const { city, url } = params;
  const serviceData = await getServiceData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes;
  const displayCity = city === 'morocco' ? 'Morocco' : city.charAt(0).toUpperCase() + city.slice(1);
  const serviceType = attributes.type || 'Professional';

  const enhancedParams = {
    ...params,
    type: serviceType,
    category: params.category || 'services',
  };

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.title || `Professional ${serviceType} Service`;
  const listingDescription = stripHtmlTags(attributes.description) || `Find reliable ${serviceType} services in ${displayCity}.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const seoH2 = `Top-Rated ${serviceType} Professionals in ${displayCity}`;

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": listingTitle,
    "serviceType": serviceType,
    "description": listingDescription.substring(0, 250),
    "image": listingPicture,
    "provider": {
      "@type": "LocalBusiness",
      "name": attributes.seller?.name || "Professional Provider",
      "address": attributes.address || "Morocco",
      "telephone": attributes.phone ? `+212${attributes.phone}` : undefined,
    },
    "areaServed": {
      "@type": "City",
      "name": displayCity,
    },
    "offers": {
      "@type": "Offer",
      "price": attributes.price || "0",
      "priceCurrency": "MAD",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://rents.ma/en" },
      { "@type": "ListItem", "position": 2, "name": "Services", "item": `https://rents.ma/en/services` },
      { "@type": "ListItem", "position": 3, "name": displayCity, "item": `https://rents.ma/en/services/${city}` },
      { "@type": "ListItem", "position": 4, "name": serviceType, "item": `https://rents.ma/en/services/${city}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/en/services/${city}/${url}` },
    ],
  };
  // --- End of SEO & Schema Variable Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script id="service-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Visually Hidden Semantic HTML for SEO */}
      <article style={{ display: 'none' }}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{listingDescription}</p>
      </article>

      <ServicePageView params={enhancedParams} serviceData={serviceData} />
    </MainLayout>
  );
}

ServicePage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    category: PropTypes.string,
  }).isRequired,
};
