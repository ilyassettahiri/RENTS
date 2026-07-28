import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ListingView from 'src/sections/listing-page/listing-view';
import PropTypes from 'prop-types';

// --- Helper Functions ---
function formatCityName(city) {
  if (!city) return 'Tout le Maroc';
  if (city.toLowerCase() === 'morocco' || city.toLowerCase() === 'maroc') return 'Tout le Maroc';
  return city
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function cleanText(html, maxLength = 160) {
  if (!html) return '';
  const plain = html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.substring(0, maxLength).trim()}...`;
}

function getImageUrl(picture) {
  if (!picture) return 'https://rents.ma/android-chrome-512x512.png';
  if (picture.startsWith('http://') || picture.startsWith('https://')) return picture;
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || 'https://rents.ma/uploads/';
  return `${imageBaseUrl.replace(/\/$/, '')}/${picture.replace(/^\//, '')}`;
}

function formatPhoneNumber(phone) {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('212')) return `+${cleaned}`;
  if (cleaned.startsWith('0')) return `+212${cleaned.substring(1)}`;
  return `+212${cleaned}`;
}

const categoryTranslationsFr = {
  activities: 'Activités',
  apartments: 'Appartements',
  cars: 'Voitures',
  motorcycles: 'Motos',
  surf: 'Matériel de Surf',
  transportation: 'Transports',
  bicycles: 'Vélos',
  villas: 'Villas',
  boats: 'Bateaux',
  'airport-taxis': 'Taxis Aéroport',
  riads: 'Riads',
  scooters: 'Scooters',
  caravans: 'Camping-cars & Caravanes',
  tours: 'Tours & Excursions',
};

const translateCategoryToFr = (category) =>
  categoryTranslationsFr[category] ||
  category.charAt(0).toUpperCase() + category.slice(1);

// --- Data Fetching Helper ---
async function getListingData(category, url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/listings/${category}/${url}`;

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
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error('Failed to fetch listing data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { category, city, url } = params;
  const listingData = await getListingData(category, url);

  const translatedCategory = translateCategoryToFr(category);
  const displayCity = formatCityName(city);

  let listingPicture = 'https://rents.ma/android-chrome-512x512.png';
  let listingTitle = `Location ${translatedCategory} à ${displayCity}`;
  let listingDescription = `Louez cet équipement ou bien (${translatedCategory.toLowerCase()}) à ${displayCity} sur Rents.ma, votre marketplace de location au Maroc.`;

  if (listingData?.data?.attributes) {
    const attributes = listingData.data.attributes;
    listingTitle = attributes.title || listingTitle;
    const plainDescription = cleanText(attributes.description || '', 160);
    if (plainDescription) listingDescription = plainDescription;
    listingPicture = getImageUrl(attributes.picture);
  }

  const pageUrl = `https://rents.ma/fr/${city}/${category}/${url}`;
  const fullMetaTitle = `${listingTitle} - Location ${translatedCategory} à ${displayCity} | Rents.ma`;

  return {
    title: fullMetaTitle,
    description: listingDescription,
    keywords: `Location ${translatedCategory} ${displayCity}, ${translatedCategory} à louer ${displayCity}, ${listingTitle}`,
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
      title: fullMetaTitle,
      description: listingDescription,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: `${listingTitle} - Location à ${displayCity}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullMetaTitle,
      description: listingDescription,
      images: [listingPicture],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        en: `https://rents.ma/en/${city}/${category}/${url}`,
        fr: pageUrl,
        'x-default': `https://rents.ma/en/${city}/${category}/${url}`,
      },
    },
  };
}

// --- Main Page Component ---
export default async function ListingPage({ params }) {
  const { city, category, url } = params;
  const listingData = await getListingData(category, url);

  if (!listingData || !listingData.data) {
    notFound();
  }

  const attributes = listingData.data.attributes || {};
  const translatedCategory = translateCategoryToFr(category);
  const displayCity = formatCityName(city);

  const listingTitle = attributes.title || 'Annonce de location';
  const price = attributes.price || '0';
  const description = attributes.description || '';
  const picture = getImageUrl(attributes.picture);
  const reviewsArray = attributes.reviewslistings || [];

  const pageUrl = `https://rents.ma/fr/${city}/${category}/${url}`;

  // Structured Reviews
  const reviewObjects = reviewsArray.map((review) => ({
    '@type': 'Review',
    author: {
      '@type': 'Person',
      name: review.name || 'Anonyme',
    },
    datePublished: review.created_at || new Date().toISOString(),
    reviewBody: cleanText(review.message || '', 300),
    reviewRating: {
      '@type': 'Rating',
      ratingValue: String(review.rating || '5'),
      bestRating: '5',
      worstRating: '1',
    },
  }));

  // Next Year Date for Price Validity
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);

  // Schema Definitions
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listingTitle,
    image: picture,
    description: cleanText(description, 200),
    sku: String(listingData.data.id),
    brand: {
      '@type': 'Brand',
      name: 'Rents.ma',
    },
    offers: {
      '@type': 'Offer',
      url: pageUrl,
      priceCurrency: attributes.currency || 'MAD',
      price: String(price),
      priceValidUntil: nextYear.toISOString().split('T')[0],
      availability: 'https://schema.org/InStock',
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        url: 'https://rents.ma/privacy-policy',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressLocality: attributes.city || displayCity,
          addressCountry: 'MA',
        },
      },
    },
    ...(reviewObjects.length > 0 && {
      review: reviewObjects,
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: String(attributes.averageRating || '4.8'),
        reviewCount: String(reviewObjects.length),
      },
    }),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://rents.ma/fr' },
      { '@type': 'ListItem', position: 2, name: displayCity, item: `https://rents.ma/fr/${city}` },
      { '@type': 'ListItem', position: 3, name: translatedCategory, item: `https://rents.ma/fr/${city}/${category}` },
      { '@type': 'ListItem', position: 4, name: listingTitle, item: pageUrl },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: attributes.seller?.name || 'Partenaire Rents.ma',
    image: picture,
    address: {
      '@type': 'PostalAddress',
      streetAddress: attributes.address || 'Maroc',
      addressLocality: attributes.city || displayCity,
      addressRegion: attributes.city || displayCity,
      addressCountry: 'MA',
    },
    url: pageUrl,
    ...(attributes.phone && { telephone: formatPhoneNumber(attributes.phone) }),
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Quel est le prix de location pour ${listingTitle} ?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Le tarif est de ${price} ${attributes.currency || 'MAD'} par ${attributes.per || 'jour'}.`,
        },
      },
      {
        '@type': 'Question',
        name: `Où se situe cette location à ${displayCity} ?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Cette offre est disponible à ${attributes.city || displayCity}, Maroc. Les détails exacts de remise du bien sont spécifiés lors de la réservation avec le partenaire.`,
        },
      },
    ],
  };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* Structured Data Scripts */}
      <Script
        id="product-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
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

      {/* Visually Hidden Title for Crawler Outline Context */}
      <h1 style={{ display: 'none' }}>{`${listingTitle} - ${displayCity}`}</h1>

      <ListingView params={params} listingData={listingData} />
    </MainLayout>
  );
}

ListingPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};
