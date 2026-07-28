import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ServicePageView from 'src/sections/service-page/service-page-view';
import PropTypes from 'prop-types';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Helper Functions ---
function formatCityName(city) {
  if (!city) return 'Maroc';
  const lower = city.toLowerCase();
  if (lower === 'morocco' || lower === 'maroc') return 'Tout le Maroc';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function stripHtmlTags(html, maxLength = 160) {
  if (!html) return '';
  const plain = html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

function buildImageUrl(picturePath) {
  if (!picturePath) return DEFAULT_IMAGE;
  if (picturePath.startsWith('http')) return picturePath;
  const baseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';
  return `${baseUrl}${picturePath}`;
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
    console.error('Failed to fetch service data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, url } = params;
  const displayCity = formatCityName(city);
  const serviceData = await getServiceData(url);

  let listingPicture = DEFAULT_IMAGE;
  let listingTitle = `Service Professionnel à ${displayCity} | Rents.ma`;
  let listingDescription = `Trouvez et contactez des professionnels qualifiés pour vos besoins à ${displayCity} sur Rents.ma.`;

  if (serviceData?.data?.attributes) {
    const attributes = serviceData.data.attributes;
    const serviceType = attributes.type || 'Professionnel';

    listingTitle = attributes.title
      ? `${attributes.title} - Service à ${displayCity} | Rents.ma`
      : `Service de ${serviceType} à ${displayCity} | Rents.ma`;

    if (attributes.description) {
      listingDescription = stripHtmlTags(attributes.description, 160);
    }

    if (attributes.picture) {
      listingPicture = buildImageUrl(attributes.picture);
    }
  }

  return {
    title: listingTitle,
    description: listingDescription,
    keywords: `Service à ${displayCity}, prestataire ${displayCity}, artisan ${displayCity}, professionnels ${displayCity}, Rents.ma`,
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
      url: `${SITE_URL}/fr/services/${city}/${url}`,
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
      canonical: `${SITE_URL}/fr/services/${city}/${url}`,
      languages: {
        en: `${SITE_URL}/en/services/${city}/${url}`,
        fr: `${SITE_URL}/fr/services/${city}/${url}`,
        'x-default': `${SITE_URL}/en/services/${city}/${url}`,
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

  const attributes = serviceData.data.attributes || {};
  const displayCity = formatCityName(city);
  const serviceType = attributes.type || 'Professionnel';

  const enhancedParams = {
    ...params,
    type: serviceType,
    category: params.category || 'services',
  };

  const listingTitle = attributes.title || `Service Professionnel ${serviceType}`;
  const rawDescription = attributes.description || `Trouvez des services de ${serviceType} fiables à ${displayCity}.`;
  const cleanDescription = stripHtmlTags(rawDescription, 250);
  const listingPicture = buildImageUrl(attributes.picture);

  const seoH2 = `Professionnels et prestataires de services à ${displayCity}`;

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    'name': listingTitle,
    'serviceType': serviceType,
    'description': cleanDescription,
    'image': listingPicture,
    'provider': {
      '@type': 'LocalBusiness',
      'name': attributes.seller?.name || 'Rents.ma Partner',
      'url': `${SITE_URL}/fr/services/${city}/${url}`,
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': attributes.address || 'Adresse non fournie',
        'addressLocality': attributes.city || displayCity,
        'postalCode': attributes.zip || '30000',
        'addressCountry': 'MA',
      },
      'telephone': attributes.phone ? (attributes.phone.startsWith('+') ? attributes.phone : `+212${attributes.phone}`) : undefined,
    },
    'areaServed': {
      '@type': 'City',
      'name': displayCity,
    },
    'offers': {
      '@type': 'Offer',
      'price': attributes.price ? String(attributes.price) : '0',
      'priceCurrency': 'MAD',
      'availability': 'https://schema.org/InStock',
      'url': `${SITE_URL}/fr/services/${city}/${url}`,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Services', 'item': `${SITE_URL}/fr/services` },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `${SITE_URL}/fr/services/${city}` },
      { '@type': 'ListItem', 'position': 4, 'name': listingTitle, 'item': `${SITE_URL}/fr/services/${city}/${url}` },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': attributes.seller?.name || 'Rents.ma Partner',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': attributes.address || 'Adresse non fournie',
      'addressLocality': attributes.city || displayCity,
      'postalCode': attributes.zip || '30000',
      'addressCountry': 'MA',
    },
    'url': `${SITE_URL}/fr/services/${city}/${url}`,
    'telephone': attributes.phone ? (attributes.phone.startsWith('+') ? attributes.phone : `+212${attributes.phone}`) : '',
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
      <Script
        id="local-business-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />

      {/* Visually Hidden Semantic HTML for Search Crawlers */}
      <article style={{ display: 'none' }}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{cleanDescription}</p>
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
