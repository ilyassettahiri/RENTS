import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ListingView from 'src/sections/listing-page/listing-view';
import PropTypes from 'prop-types';

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, '');
}

const categoryTranslationsFr = {
  activities: 'Activités',
  apartments: 'Appartements',
  cars: 'Voitures',
  motorcycles: 'Motos',
  surf: 'Surf',
  transportation: 'Transport',
  bicycles: 'Vélos',
  villas: 'Villas',
  boats: 'Bateaux',
  'airport-taxis': 'Taxis aéroport',
  riads: 'Riads',
  scooters: 'Scooters',
  caravans: 'Caravanes',
  tours: 'visites',
};

const translateCategoryToFr = (category) => categoryTranslationsFr[category] || category;

/**
 * Fetches listing data from the API.
 * Leverages intelligent conditional caching based on authentication state.
 */
async function getListingData(category, url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/listings/${category}/${url}`;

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
    // Authenticated sessions bypass the shared cache layout entirely
    fetchOptions.cache = 'no-store';
  } else {
    // Unauthenticated guest requests are safely cached for 1 hour
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error('Failed to fetch listing data:', error);
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { category, city, url } = params;
  const listingData = await getListingData(category, url);

  const translatedCategory = translateCategoryToFr(category);
  const displayCity = city === 'morocco' ? 'tout le Maroc' : city;

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Meilleur ${translatedCategory} à louer à ${displayCity}`;
  let listingDescription = `Découvrez cet exclusif ${translatedCategory} à louer à ${displayCity} sur Rents.ma, la plus grande place de marché de location au Maroc.`;

  if (listingData?.data?.attributes) {
    const attributes = listingData.data.attributes;
    listingTitle = attributes.title || listingTitle;
    const plainDescription = stripHtmlTags(attributes.description || '');
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;
    if (attributes.picture) {
      listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}`;
    }
  }

  return {
    title: `${listingTitle} | Rents.ma`,
    description: listingDescription,
    keywords: `Locations de ${translatedCategory} à ${displayCity}, ${translatedCategory} à louer à ${displayCity}, Meilleures locations de ${translatedCategory} à ${displayCity}`,
    openGraph: {
      type: 'article',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}/${category}/${url}`,
      title: `${listingTitle} | Rents.ma`,
      description: listingDescription,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: `Location de ${translatedCategory} à ${displayCity} – Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${listingTitle} | Rents.ma`,
      description: listingDescription,
      image: listingPicture,
    },
    alternates: {
      canonical: `https://rents.ma/fr/${city}/${category}/${url}`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}/${url}`,
        fr: `https://rents.ma/fr/${city}/${category}/${url}`,
      },
    },
  };
}

export default async function ListingPage({ params }) {
  const { city, category, url } = params;
  const listingData = await getListingData(category, url);

  if (!listingData || !listingData.data) {
    notFound();
  }

  const attributes = listingData.data.attributes;
  const translatedCategory = translateCategoryToFr(category);
  const displayCity = city === 'morocco' ? 'tout le Maroc' : city;

  // --- Start of JSON-LD Schema Generation ---
  const listingTitle = attributes.title || '';
  const price = attributes.price || '0';
  const description = attributes.description || '';
  const picture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : 'https://rents.ma/android-chrome-512x512.png';
  const reviewsArray = attributes.reviewslistings || [];

  const reviewObjects = reviewsArray.map((review) => ({
    '@type': 'Review',
    'author': {
      '@type': 'Person',
      'name': review.name || 'Anonyme'
    },
    'datePublished': review.created_at || new Date().toISOString(),
    'reviewBody': review.message || '',
    'reviewRating': {
      '@type': 'Rating',
      'ratingValue': review.rating || '5',
      'bestRating': '5',
      'worstRating': '1',
    },
  }));

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': listingTitle,
    'image': picture,
    'description': stripHtmlTags(description).substring(0, 200),
    'sku': String(listingData.data.id),
    'brand': {
      '@type': 'Brand',
      'name': 'RENTS.ma',
    },
    'offers': {
      '@type': 'Offer',
      'url': `https://rents.ma/fr/${city}/${category}/${url}`,
      'priceCurrency': attributes.currency || 'MAD',
      'price': String(price),
      'priceValidUntil': new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
      'availability': 'http://schema.org/InStock',
      'hasMerchantReturnPolicy': {
        '@type': 'MerchantReturnPolicy',
        'url': 'https://rents.ma/privacy-policy',
      },
      'shippingDetails': {
        '@type': 'OfferShippingDetails',
        'shippingDestination': {
          '@type': 'DefinedRegion',
          'addressLocality': attributes.city || displayCity,
          'addressCountry': 'MA',
        },
      },
    },
    ...(reviewObjects.length > 0 && {
      'review': reviewObjects,
      'aggregateRating': {
        '@type': 'AggregateRating',
        'ratingValue': String(attributes.averageRating || '4.8'),
        'reviewCount': String(reviewObjects.length),
      }
    })
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Accueil', 'item': 'https://rents.ma/fr' },
      { '@type': 'ListItem', 'position': 2, 'name': displayCity, 'item': `https://rents.ma/fr/${city}` },
      { '@type': 'ListItem', 'position': 3, 'name': translatedCategory, 'item': `https://rents.ma/fr/${city}/${category}` },
      { '@type': 'ListItem', 'position': 4, 'name': listingTitle, 'item': `https://rents.ma/fr/${city}/${category}/${url}` },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': attributes.seller?.name || 'Partenaire RENTS.ma',
    'image': picture,
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': attributes.address || 'Maroc',
      'addressLocality': attributes.city || displayCity,
      'addressRegion': attributes.city || 'Maroc',
      'addressCountry': 'MA',
    },
    'url': `https://rents.ma/fr/${city}/${category}/${url}`,
    'telephone': attributes.phone ? `+212${attributes.phone}` : '',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': `Combien coûte la location de ce ${translatedCategory} à ${displayCity} ?`,
        'acceptedAnswer': { '@type': 'Answer', 'text': `Le prix de location est de ${price} ${attributes.currency || 'MAD'} par ${attributes.per || 'jour'}.` },
      },
      {
        '@type': 'Question',
        'name': `Où puis-je récupérer ce ${translatedCategory} ?`,
        'acceptedAnswer': { '@type': 'Answer', 'text': `Cet hébergement ou véhicule est situé à ${attributes.city || displayCity}, Maroc. Les modalités exactes sont à confirmer avec le prestataire.` },
      },
    ],
  };
  // --- End of JSON-LD Schema Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      <Script id="product-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Script id="local-business-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <Script id="faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <ComingSoonH1 title={listingTitle} />

      <ListingView params={params} listingData={listingData} />
    </MainLayout>
  );
}

function ComingSoonH1({ title }) {
  return <h1 style={{ display: 'none' }}>{title}</h1>;
}

ListingPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};
