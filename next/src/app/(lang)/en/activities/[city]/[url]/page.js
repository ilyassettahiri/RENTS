import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ActivitiePageView from 'src/sections/activitie-page/activitie-page-view';
import PropTypes from 'prop-types';

// --- Helper Functions ---
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, '').replace(/\s+/g, ' ').trim();
}

// --- Dynamic Authenticated Data Fetching ---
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

  const displayCity = city === 'morocco' ? 'Morocco' : city.charAt(0).toUpperCase() + city.slice(1);

  let listingPicture = 'https://rents.ma/android-chrome-512x512.png';
  let listingTitle = `Best ${type || ''} Activity in ${displayCity}`;
  let listingDescription = `Explore the finest ${type || ''} activity in ${displayCity}. Discover top-rated experiences and book your next adventure on Rents.ma.`;

  if (activityData?.data?.attributes) {
    const attributes = activityData.data.attributes;
    listingTitle = attributes.title || listingTitle;

    // Use custom DB meta_description first; fall back to stripped body description
    if (attributes.meta_description && attributes.meta_description.trim() !== '') {
      listingDescription = attributes.meta_description.trim();
    } else if (attributes.description) {
      const plainDescription = stripHtmlTags(attributes.description);
      listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;
    }

    if (attributes.picture) {
      listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}`;
    }
  }

  const pageUrl = `https://rents.ma/en/activities/${city}/${url}`;

  return {
    title: `${listingTitle} | Rents.ma`,
    description: listingDescription,
    keywords: `Best ${type || ''} activity in ${displayCity}, Top experiences in ${displayCity}, ${type || ''} tours in ${displayCity}, Morocco experiences, Rents.ma`,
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
      title: `${listingTitle} | Rents.ma`,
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
      title: `${listingTitle} | Rents.ma`,
      description: listingDescription,
      images: [listingPicture],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        en: `https://rents.ma/en/activities/${city}/${url}`,
        fr: `https://rents.ma/fr/activities/${city}/${url}`,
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
  const displayCity = city === 'morocco' ? 'Morocco' : city.charAt(0).toUpperCase() + city.slice(1);

  const listingTitle = attributes.title || `Activity in ${displayCity}`;
  const listingDescription = attributes.meta_description || stripHtmlTags(attributes.description) || `Discover this activity in ${displayCity}.`;

  const listingPicture = attributes.picture
    ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}`
    : 'https://rents.ma/android-chrome-512x512.png';

  const galleryImages = (attributes.images || []).map(
    (img) => `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${img.picture}`
  );
  const allImages = [listingPicture, ...galleryImages];

  const reviewsArray = attributes.reviewslistings || [];

  const reviewObjects = reviewsArray.map((review) => ({
    '@type': 'Review',
    'author': {
      '@type': 'Person',
      'name': review.name || 'Anonymous',
    },
    'datePublished': review.created_at || new Date().toISOString(),
    'reviewBody': review.message || '',
    'reviewRating': {
      '@type': 'Rating',
      'ratingValue': String(review.rating || '5'),
      'bestRating': '5',
      'worstRating': '1',
    },
  }));

  const activitySchema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    'name': listingTitle,
    'description': listingDescription.substring(0, 250),
    'image': allImages,
    'startDate': attributes.startdate || new Date().toISOString(),
    'endDate': attributes.enddate || new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
    'eventStatus': 'https://schema.org/EventScheduled',
    'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
    'location': {
      '@type': 'Place',
      'name': attributes.address || `${displayCity}, Morocco`,
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': attributes.address || displayCity,
        'addressLocality': attributes.city || displayCity,
        'addressCountry': 'MA',
      },
    },
    'offers': {
      '@type': 'Offer',
      'url': `https://rents.ma/en/activities/${city}/${url}`,
      'price': String(attributes.price || '0'),
      'priceCurrency': attributes.currency || 'MAD',
      'availability': 'https://schema.org/InStock',
      'validFrom': new Date().toISOString(),
    },
    'organizer': {
      '@type': 'Organization',
      'name': attributes.seller?.name || 'RENTS.ma Partner',
      'url': 'https://rents.ma',
    },
    ...(reviewsArray.length > 0
      ? {
          'review': reviewObjects,
          'aggregateRating': {
            '@type': 'AggregateRating',
            'ratingValue': String(attributes.averageRating || '5.0'),
            'reviewCount': String(attributes.total_reviews || reviewsArray.length),
            'bestRating': '5',
            'worstRating': '1',
          },
        }
      : {}),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Activities', 'item': 'https://rents.ma/en/activities' },
      { '@type': 'ListItem', 'position': 3, 'name': displayCity, 'item': `https://rents.ma/en/activities/${city}` },
      ...(type ? [{ '@type': 'ListItem', 'position': 4, 'name': type, 'item': `https://rents.ma/en/activities/${city}` }] : []),
      { '@type': 'ListItem', 'position': type ? 5 : 4, 'name': listingTitle, 'item': `https://rents.ma/en/activities/${city}/${url}` },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': attributes.seller?.name || 'RENTS.ma Partner',
    'image': listingPicture,
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': attributes.address || 'Morocco',
      'addressLocality': attributes.city || displayCity,
      'postalCode': attributes.zip || '',
      'addressCountry': 'MA',
    },
    'url': `https://rents.ma/en/activities/${city}/${url}`,
    'telephone': attributes.phone ? `+212${attributes.phone.replace(/^\+212/, '')}` : '',
  };

  // Dynamic FAQ list based on DB Q&A fields or fallback
  const faqList = [];
  if (attributes.questiona && attributes.answera) {
    faqList.push({ '@type': 'Question', 'name': attributes.questiona, 'acceptedAnswer': { '@type': 'Answer', 'text': attributes.answera } });
  }
  if (attributes.questionb && attributes.answerb) {
    faqList.push({ '@type': 'Question', 'name': attributes.questionb, 'acceptedAnswer': { '@type': 'Answer', 'text': attributes.answerb } });
  }
  if (attributes.questionc && attributes.answerc) {
    faqList.push({ '@type': 'Question', 'name': attributes.questionc, 'acceptedAnswer': { '@type': 'Answer', 'text': attributes.answerc } });
  }

  if (faqList.length === 0) {
    faqList.push(
      {
        '@type': 'Question',
        'name': `How much does it cost to book ${listingTitle} in ${displayCity}?`,
        'acceptedAnswer': { '@type': 'Answer', 'text': `The activity price is ${attributes.price || '0'} ${attributes.currency || 'MAD'} per ${attributes.per || 'person/session'}.` },
      },
      {
        '@type': 'Question',
        'name': `Where does this activity take place in ${displayCity}?`,
        'acceptedAnswer': { '@type': 'Answer', 'text': `This experience is located in ${attributes.city || displayCity}, Morocco. Specific meeting point and logistics will be confirmed upon booking.` },
      }
    );
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': faqList,
  };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      <Script id="activity-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(activitySchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Script id="local-business-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <Script id="faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <h1 style={{ display: 'none' }}>{listingTitle}</h1>

      <ActivitiePageView params={enhancedParams} serviceData={serviceData} />
    </MainLayout>
  );
}

ActivitiePage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string,
    url: PropTypes.string.isRequired,
    category: PropTypes.string,
  }).isRequired,
};
