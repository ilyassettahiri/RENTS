import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';
import ListingView from 'src/sections/listing-page/listing-view';
import PropTypes from 'prop-types';

const seoCategoryMap = {
  villa:          'Villa',
  car:            'Car',
  apartment:      'Apartment',
  motorcycle:     'Motorcycle',
  surf:           'Surf',
  transportation: 'Transportation',
  bicycle:        'Bicycle',
  boat:           'Boat',
  'airport-taxi': 'Airport taxi',
  riad:           'Riad',
  scooter:        'Scooter',
  caravan:        'Caravan',
};

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, '').replace(/\s+/g, ' ').trim();
}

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
    fetchOptions.cache = 'no-store';
  } else {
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

  const displayCity = city === 'morocco' ? 'Morocco' : city.charAt(0).toUpperCase() + city.slice(1);
  const seoCategory = seoCategoryMap[category] || category;

  let listingPicture = 'https://rents.ma/android-chrome-512x512.png';
  let listingTitle = `Best ${seoCategory} for Rent in ${displayCity}`;
  let listingDescription = `Discover this exclusive ${seoCategory} for rent in ${displayCity}. Explore details on Rents.ma, the largest rental marketplace in Morocco.`;

  if (listingData?.data?.attributes) {
    const attributes = listingData.data.attributes;
    listingTitle = attributes.title ? `${attributes.title}` : listingTitle;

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

  const pageUrl = `https://rents.ma/en/${city}/${category}/${url}`;

  return {
    title: `${listingTitle} | Rents.ma`,
    description: listingDescription,
    keywords: `${seoCategory} rental in ${displayCity}, ${displayCity} ${seoCategory} for rent, Best ${category} in ${displayCity}, Trusted ${seoCategory} rental providers in ${displayCity}, Rents.ma`,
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
        en: `https://rents.ma/en/${city}/${category}/${url}`,
        fr: `https://rents.ma/fr/${city}/${category}/${url}`,
      },
    },
  };
}

export default async function ListingPage({ params }) {
  const { category, url, city } = params;
  const listingData = await getListingData(category, url);

  if (!listingData || !listingData.data) {
    notFound();
  }

  const attributes = listingData.data.attributes;
  const displayCity = city === 'morocco' ? 'Morocco' : city.charAt(0).toUpperCase() + city.slice(1);
  const seoCategory = seoCategoryMap[category] || category;

  // --- Start of JSON-LD Schema Generation ---
  const listingTitle = attributes.title || '';
  const price = attributes.price || '0';
  const description = attributes.meta_description || stripHtmlTags(attributes.description || '').substring(0, 200);

  const picture = attributes.picture
    ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}`
    : 'https://rents.ma/android-chrome-512x512.png';

  const galleryImages = (attributes.images || []).map(
    (img) => `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${img.picture}`
  );
  const allImages = [picture, ...galleryImages];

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

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': listingTitle,
    'image': allImages,
    'description': description,
    'sku': String(listingData.data.id),
    'brand': {
      '@type': 'Brand',
      'name': 'RENTS.ma',
    },
    'offers': {
      '@type': 'Offer',
      'url': `https://rents.ma/en/${city}/${category}/${url}`,
      'priceCurrency': attributes.currency || 'MAD',
      'price': String(price),
      'priceValidUntil': new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
      'availability': 'https://schema.org/InStock',
      'itemCondition': 'https://schema.org/UsedCondition',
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
      { '@type': 'ListItem', 'position': 2, 'name': displayCity, 'item': `https://rents.ma/en/${city}` },
      { '@type': 'ListItem', 'position': 3, 'name': seoCategory, 'item': `https://rents.ma/en/${city}/${category}` },
      { '@type': 'ListItem', 'position': 4, 'name': listingTitle, 'item': `https://rents.ma/en/${city}/${category}/${url}` },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': attributes.seller?.name || 'RENTS.ma Partner',
    'image': picture,
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': attributes.address || 'Morocco',
      'addressLocality': attributes.city || displayCity,
      'addressRegion': attributes.city || 'Morocco',
      'addressCountry': 'MA',
    },
    'url': `https://rents.ma/en/${city}/${category}/${url}`,
    'telephone': attributes.phone ? `+212${attributes.phone.replace(/^\+212/, '')}` : '',
  };

  // Build FAQ items dynamically from DB Q&A fields or fallback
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
        'name': `How much does it cost to rent this ${seoCategory} in ${displayCity}?`,
        'acceptedAnswer': { '@type': 'Answer', 'text': `The rental price is ${price} ${attributes.currency || 'MAD'} per ${attributes.per || 'day'}.` },
      },
      {
        '@type': 'Question',
        'name': `Where can I pick up this ${seoCategory}?`,
        'acceptedAnswer': { '@type': 'Answer', 'text': `This item is located in ${attributes.city || displayCity}, Morocco. Specific pickup and delivery arrangements can be confirmed directly with the owner.` },
      }
    );
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': faqList,
  };
  // --- End of JSON-LD Schema Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      <Script id="product-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Script id="local-business-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <Script id="faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <h1 style={{ display: 'none' }}>{listingTitle}</h1>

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
