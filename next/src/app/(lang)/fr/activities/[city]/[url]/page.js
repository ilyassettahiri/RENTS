import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ActivitiePageView from 'src/sections/activitie-page/activitie-page-view';
import PropTypes from 'prop-types';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Helper Functions ---
function formatCityName(city) {
  if (!city) return 'Tout le Maroc';
  const lower = city.toLowerCase();
  if (lower === 'morocco' || lower === 'maroc') return 'Tout le Maroc';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function cleanText(html, maxLength = 160) {
  if (!html) return '';
  const plain = html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

function getImageUrl(picture) {
  if (!picture) return DEFAULT_IMAGE;
  if (picture.startsWith('http://') || picture.startsWith('https://')) return picture;
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || `${SITE_URL}/uploads/`;
  return `${imageBaseUrl.replace(/\/$/, '')}/${picture.replace(/^\//, '')}`;
}

function formatPhoneNumber(phone) {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('212')) return `+${cleaned}`;
  if (cleaned.startsWith('0')) return `+212${cleaned.substring(1)}`;
  return `+212${cleaned}`;
}

// --- Dynamic Data Fetching ---
async function getActivityData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/activities/${url}`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(authToken && { Authorization: `Bearer ${authToken}` }),
  };

  const fetchOptions = {
    method: 'GET',
    headers,
  };

  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error('Failed to fetch activity data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const activityData = await getActivityData(url);

  const displayCity = formatCityName(city);
  const pageUrl = `${SITE_URL}/fr/activities/${city}/${url}`;

  let listingPicture = DEFAULT_IMAGE;
  let listingTitle = `Meilleure Activité à ${displayCity} - Expérience sur Rents.ma`;
  let listingDescription = `Découvrez et réservez cette activité unique à ${displayCity} avec des prestataires locaux de confiance sur Rents.ma.`;

  if (activityData?.data?.attributes) {
    const attributes = activityData.data.attributes;
    listingTitle = attributes.title || listingTitle;
    const plainDescription = cleanText(attributes.description || '', 160);
    if (plainDescription) listingDescription = plainDescription;
    listingPicture = getImageUrl(attributes.picture);
  }

  const metaTitle = `${listingTitle} - ${displayCity} | Rents.ma`;

  return {
    title: metaTitle,
    description: listingDescription,
    keywords: `Activité ${displayCity}, excursion ${displayCity}, loisirs ${displayCity}, ${type || ''} ${displayCity}, réservez activité ${displayCity}, Rents.ma`,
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
      locale: 'fr_FR',
      url: pageUrl,
      siteName: 'Rents.ma',
      title: metaTitle,
      description: listingDescription,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: `${listingTitle} - ${displayCity}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: listingDescription,
      images: [listingPicture],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        en: `${SITE_URL}/en/activities/${city}/${url}`,
        fr: pageUrl,
        'x-default': `${SITE_URL}/en/activities/${city}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ActivitiePage({ params }) {
  const { city, type, url } = params;
  const serviceData = await getActivityData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes || {};
  const displayCity = formatCityName(city);

  const listingTitle = attributes.title || `Activité à ${displayCity}`;
  const listingDescription = cleanText(attributes.description || '', 250) || `Découvrez cette activité à ${displayCity}.`;
  const listingPicture = getImageUrl(attributes.picture);
  const price = attributes.price ? String(attributes.price) : '0';
  const pageUrl = `${SITE_URL}/fr/activities/${city}/${url}`;

  // Structured Data Schemas
  const activitySchema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    'name': listingTitle,
    'description': listingDescription,
    'image': listingPicture,
    'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
    'eventStatus': 'https://schema.org/EventScheduled',
    'location': {
      '@type': 'Place',
      'name': attributes.city ? formatCityName(attributes.city) : displayCity,
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': attributes.address || 'Maroc',
        'addressLocality': attributes.city ? formatCityName(attributes.city) : displayCity,
        'addressCountry': 'MA',
      },
    },
    'offers': {
      '@type': 'Offer',
      'url': pageUrl,
      'price': price,
      'priceCurrency': attributes.currency || 'MAD',
      'availability': 'https://schema.org/InStock',
      'validFrom': new Date().toISOString().split('T')[0],
    },
    'organizer': {
      '@type': 'Organization',
      'name': attributes.seller?.name || 'Rents.ma',
      'url': SITE_URL,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': `${SITE_URL}/fr` },
      { '@type': 'ListItem', 'position': 2, 'name': 'Activités', 'item': `${SITE_URL}/fr/activities` },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `${SITE_URL}/fr/activities/${city}` },
      ...(type
        ? [{ '@type': 'ListItem', 'position': 4, 'name': type, 'item': `${SITE_URL}/fr/activities/${city}` }]
        : []),
      {
        '@type': 'ListItem',
        'position': type ? 5 : 4,
        'name': listingTitle,
        'item': pageUrl,
      },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': attributes.seller?.name || 'Partenaire Rents.ma',
    'image': listingPicture,
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': attributes.address || 'Maroc',
      'addressLocality': attributes.city ? formatCityName(attributes.city) : displayCity,
      'addressRegion': attributes.city ? formatCityName(attributes.city) : displayCity,
      'addressCountry': 'MA',
    },
    'url': pageUrl,
    ...(attributes.phone && { telephone: formatPhoneNumber(attributes.phone) }),
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `Quel est le prix pour ${listingTitle} à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Le tarif pour cette activité est de ${price} ${attributes.currency || 'MAD'} par participant ou session.`,
        },
      },
      {
        '@type': 'Question',
        'name': `Comment réserver cette activité à ${displayCity} ?`,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Vous pouvez réserver ou contacter directement l'organisateur sur Rents.ma pour vérifier les disponibilités et planifier votre expérience à ${displayCity}.`,
        },
      },
    ],
  };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* Structured Data Scripts */}
      <Script
        id="activity-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(activitySchema) }}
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
      <Script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Visually hidden semantic heading for indexing crawlers */}
      <h1 style={{ display: 'none' }}>{`${listingTitle} - ${displayCity}`}</h1>

      <ActivitiePageView params={params} serviceData={serviceData} />
    </MainLayout>
  );
}

ActivitiePage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
