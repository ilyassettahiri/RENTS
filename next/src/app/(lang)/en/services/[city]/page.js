import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ServicesListViewCity from 'src/sections/services-list/services-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Helper Functions and Constants ---
function formatCityName(city) {
  if (!city) return 'Morocco';
  if (city.toLowerCase() === 'morocco') return 'Morocco';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function generateItemListStructuredData(listingData, city) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  if (!listingData?.data || !Array.isArray(listingData.data) || listingData.data.length === 0) {
    return null;
  }

  const itemList = listingData.data.map((listing, index) => {
    const attributes = listing?.attributes || listing || {};
    const { title, url, picture, price, currency } = attributes;

    const rawPicture = picture || 'https://rents.ma/android-chrome-512x512.png';

    const absoluteImage = rawPicture.startsWith('http')
      ? rawPicture
      : `${imageBaseUrl}${rawPicture}`;

    const serviceUrl = `https://rents.ma/en/services/${city}/${url || ''}`;

    return {
      '@type': 'ListItem',
      'position': index + 1,
      'item': {
        '@type': 'Service',
        'name': title || 'Professional Service',
        'image': absoluteImage,
        'url': serviceUrl,
        'provider': {
          '@type': 'LocalBusiness',
          'name': attributes.seller?.name || 'Rents.ma Provider',
          'address': {
            '@type': 'PostalAddress',
            'addressLocality': formatCityName(city),
            'addressCountry': 'MA',
          },
        },
        'offers': {
          '@type': 'Offer',
          'priceCurrency': currency || 'MAD',
          'price': String(price || '0'),
          'availability': 'https://schema.org/InStock',
          'url': serviceUrl,
        },
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': `Professional Services in ${formatCityName(city)}`,
    'numberOfItems': itemList.length,
    'itemListElement': itemList,
  };
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getServicesData(city) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchservice/${city}?page=1`;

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
    fetchOptions.next = { revalidate: 600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      return null;
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching listing data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);
  const pageUrl = `https://rents.ma/en/services/${city}`;

  const metaTitle = `Professional Services in ${displayCity} | Rents.ma`;
  const metaDescription = `Find and hire skilled professionals in ${displayCity} on Rents.ma. Connect directly with reliable local providers for home maintenance, personal care, and specialized services.`;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: `Professional services in ${displayCity}, Hire professionals ${displayCity}, ${displayCity} service providers, Handyman ${displayCity}, Local services ${displayCity} Rents.ma`,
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
      title: metaTitle,
      description: metaDescription,
      images: [
        {
          url: 'https://rents.ma/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Professional Services in ${displayCity} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: ['https://rents.ma/android-chrome-512x512.png'],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        en: pageUrl,
        fr: `https://rents.ma/fr/services/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ServicesPageCity({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Services', 'item': 'https://rents.ma/en/services' },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `https://rents.ma/en/services/${city}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `How can I hire a local service provider in ${displayCity}?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Browse through verified service categories in ${displayCity} on Rents.ma, compare offers, and contact professionals directly using their contact information.`,
        },
      },
      {
        '@type': 'Question',
        'name': `Are service providers in ${displayCity} verified on Rents.ma?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Rents.ma connects users with local professionals across ${displayCity}. You can review provider profiles, descriptions, and direct details before booking.`,
        },
      },
    ],
  };

  const listingData = await getServicesData(city);
  const itemListStructuredData = generateItemListStructuredData(listingData, city);

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    'name': `Professional Services in ${displayCity} | Rents.ma`,
    'url': `https://rents.ma/en/services/${city}`,
    'description': `Explore trusted professional services in ${displayCity}. Connect with skilled providers for your home, business, or personal needs.`,
    'mainEntity': itemListStructuredData || {
      '@type': 'ItemList',
      'name': `Services in ${displayCity}`,
      'itemListElement': [],
    },
  };

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Structured Data */}
      <Script
        type="application/ld+json"
        id="services-city-webpage-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <Script
        type="application/ld+json"
        id="breadcrumb-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Script
        type="application/ld+json"
        id="services-city-faq-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {itemListStructuredData && (
        <Script
          type="application/ld+json"
          id="itemlist-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }}
        />
      )}

      {/* Hidden semantic heading for crawler outline parity */}
      <h1 style={{ display: 'none' }}>{`Professional Services in ${displayCity}`}</h1>

      <ServicesListViewCity listingData={listingData} params={params} />
    </MainLayout>
  );
}

ServicesPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
