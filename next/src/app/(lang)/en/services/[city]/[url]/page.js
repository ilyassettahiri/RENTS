import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ServicePageView from 'src/sections/service-page/service-page-view';
import PropTypes from 'prop-types';

// --- Helper Functions and Constants ---
function stripHtmlTags(html) {
  if (!html) return '';
  return html
    .replace(/<\/?[^>]+(>|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatCityName(city) {
  if (!city) return 'Morocco';
  if (city.toLowerCase() === 'morocco') return 'Morocco';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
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
    console.error('Failed to fetch service data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, url } = params;
  const serviceData = await getServiceData(url);
  const displayCity = formatCityName(city);

  const attributes = serviceData?.data?.attributes || serviceData?.data;
  const serviceType = attributes?.type || 'Professional';

  let listingPicture = 'https://rents.ma/android-chrome-512x512.png';
  let listingTitle = `Hire ${serviceType} Service in ${displayCity} | Rents.ma`;
  let listingDescription = `Looking for a reliable ${serviceType} service in ${displayCity}? Find and connect directly with trusted local professionals on Rents.ma.`;

  if (attributes) {
    listingTitle = attributes.title ? `${attributes.title} | Rents.ma` : listingTitle;
    const plainDescription = stripHtmlTags(attributes.description || '');
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;

    if (attributes.picture) {
      const imageBase = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';
      listingPicture = attributes.picture.startsWith('http')
        ? attributes.picture
        : `${imageBase}${attributes.picture}`;
    }
  }

  const pageUrl = `https://rents.ma/en/services/${city}/${url}`;

  return {
    title: listingTitle,
    description: listingDescription,
    keywords: `${serviceType} in ${displayCity}, Hire ${serviceType} ${displayCity}, Handyman ${displayCity}, Professional services ${displayCity}, Rents.ma`,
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
      type: 'article',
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
      canonical: pageUrl,
      languages: {
        en: pageUrl,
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

  const attributes = serviceData.data.attributes || serviceData.data;
  const displayCity = formatCityName(city);
  const serviceType = attributes.type || 'Professional';

  const enhancedParams = {
    ...params,
    type: serviceType,
    category: params.category || 'services',
  };

  const listingTitle = attributes.title || `Professional ${serviceType} Service`;
  const listingDescription = stripHtmlTags(attributes.description) || `Find reliable ${serviceType} services in ${displayCity}.`;

  const imageBase = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';
  const listingPicture = attributes.picture
    ? (attributes.picture.startsWith('http') ? attributes.picture : `${imageBase}${attributes.picture}`)
    : 'https://rents.ma/android-chrome-512x512.png';

  const pageUrl = `https://rents.ma/en/services/${city}/${url}`;
  const seoH2 = `Top-Rated ${serviceType} Professionals in ${displayCity}`;

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    'name': listingTitle,
    'serviceType': serviceType,
    'description': listingDescription.substring(0, 250),
    'image': listingPicture,
    'provider': {
      '@type': 'LocalBusiness',
      'name': attributes.seller?.name || 'Professional Provider',
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': attributes.address || 'Morocco',
        'addressLocality': attributes.city || displayCity,
        'addressCountry': 'MA',
      },
      ...(attributes.phone && {
        'telephone': `+212${attributes.phone.replace(/^\+?212/, '')}`,
      }),
    },
    'areaServed': {
      '@type': 'City',
      'name': displayCity,
    },
    'offers': {
      '@type': 'Offer',
      'price': String(attributes.price || '0'),
      'priceCurrency': attributes.currency || 'MAD',
      'availability': 'https://schema.org/InStock',
      'url': pageUrl,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Services', 'item': 'https://rents.ma/en/services' },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `https://rents.ma/en/services/${city}` },
      { '@type': 'ListItem', 'position': 4, 'name': listingTitle, 'item': pageUrl },
    ],
  };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script
        id="service-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <Script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Visually Hidden Semantic HTML for Search Engine Crawlers */}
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
