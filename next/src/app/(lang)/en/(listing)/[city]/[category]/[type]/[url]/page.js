import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';

import ListingView from 'src/sections/listing-page/listing-view';
import PropTypes from 'prop-types';

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

const seoCategoryMap = {
  villas: 'Villa',
  cars: 'Car',
  apartments: 'Apartment',
  motorcycles: 'Motorcycle',
  surf: 'Surf',
  transportation: 'Transportation',
  bicycles: 'Bicycle',
  boats: 'Boat',
  'airport-taxis': 'Airport taxi',
  riads: 'Riad',
  scooters: 'Scooter',
  diving: 'Diving',
  trucks: 'Truck',
  caravans: 'Caravan',
  clothes: 'Clothing',
  engins: 'Engin',
  drones: 'Drone',
  offices: 'Office',
  'electrical-tools': 'Electrical tool',
  football: 'Football',
  tennis: 'Tennis',
  furniture: 'Furniture',
  gaming: 'Gaming',
  golf: 'Golf',
  'home-appliances': 'Home appliance',
  jewelry: 'Jewelry',
  ladders: 'Ladder',
  lighting: 'Lighting',
  books: 'Book',
  shops: 'Shop',
  houses: 'House',
  'mechanical-tools': 'Mechanical tool',
  boxing: 'Boxing',
  cameras: 'Camera',
  tents: 'Tent',
  lands: 'Land',
  audio: 'Audio',
  tablets: 'Tablet',
  laptops: 'Laptop',
  'sound-systems': 'Sound system',
  routers: 'Router',
  chargers: 'Charger',
  gym: 'Gym',
  musical: 'Musical instrument',
  'power-tools': 'Power tool',
  'pressure-washers': 'Pressure washer',
  printers: 'Printer',
  hunting: 'Hunting',
  billiard: 'Billiard',
};

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, '');
}

/**
 * Fetches listing data from the API.
 * Next.js automatically deduplicates identical fetch requests.
 */
async function getListingData(category, url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/listings/${category}/${url}`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const res = await fetch(listingEndpoint, {
      method: 'GET',
      headers,
      next: { revalidate: 3600 }, // Caches the data for 1 hour
    });

    if (!res.ok) {
      // Returning null will trigger notFound() in the calling functions
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Failed to fetch listing data:', error);
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { category, type, city, url } = params;

  // Call the single, deduplicated fetch function
  const listingData = await getListingData(category, url);

  const displayCity = city === 'morocco' ? 'Morocco' : city;
  const seoCategory = seoCategoryMap[category] || category;
  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Best ${seoCategory} for Rent in ${displayCity}`;
  let listingDescription = `Discover this exclusive ${seoCategory} for rent in ${displayCity}. Explore details on Rents.ma, the largest rental marketplace in Morocco.`;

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
    title: `${listingTitle} | ${seoCategory} Rental`,
    description: listingDescription,
    keywords: `${seoCategory} rental in ${displayCity}, ${displayCity} ${seoCategory} for rent, Best ${category} in ${displayCity}, Trusted ${seoCategory} rental providers in ${displayCity}`,
    openGraph: {
      type: 'article',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}/${category}/${type}/${url}`,
      title: `${listingTitle} | ${seoCategory} Rental`,
      description: listingDescription,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: `Image of ${listingTitle}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${listingTitle} | ${seoCategory} Rental`,
      description: listingDescription,
      image: listingPicture,
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}/${category}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}/${type}/${url}`,
        ar: `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
        fr: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
      },
    },
  };
}

export default async function ListingPage({ params }) {
  const { category, url, city, type } = params;

  // This second call hits the Next.js cache, NO new network request is made.
  const listingData = await getListingData(category, url);

  if (!listingData || !listingData.data) {
    notFound();
  }

  const attributes = listingData.data.attributes;
  const displayCity = city === 'morocco' ? 'Morocco' : city;
  const seoCategory = seoCategoryMap[category] || category;

  // --- Start of JSON-LD Schema Generation ---
  const listingTitle = attributes.title || '';
  const price = attributes.price || '';
  const description = attributes.description || '';
  const picture = attributes.picture || '/android-chrome-512x512.png';
  const priceValidUntil = attributes.enddate || '2026-12-31';
  const reviewsArray = attributes.reviewslistings || [];

  const reviewObjects = reviewsArray.map((review) => ({
    '@type': 'Review',
    author: review.name,
    datePublished: review.created_at,
    reviewBody: review.message,
    reviewRating: {
      '@type': 'Rating',
      ratingValue: review.rating,
      bestRating: '5',
      worstRating: '0',
    },
  }));

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listingTitle,
    image: `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${picture}`,
    description: stripHtmlTags(description),
    sku: listingData.data.id,
    brand: {
      '@type': 'Brand',
      name: 'RENTS.ma',
    },
    offers: {
      '@type': 'Offer',
      url: `https://rents.ma/en/${city}/${category}/${type}/${url}`,
      priceCurrency: 'MAD',
      price,
      priceValidUntil,
      availability: 'http://schema.org/InStock',
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        url: 'https://rents.ma/privacy-policy',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressLocality: attributes.city || '',
          addressCountry: attributes.country || '',
          postalCode: attributes.zip || '',
        },
      },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9', // Example value
      reviewCount: '1778', // Example value
    },
    review: reviewObjects,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://rents.ma/en' },
      { '@type': 'ListItem', position: 2, name: city, item: `https://rents.ma/en/${city}` },
      { '@type': 'ListItem', position: 3, name: category, item: `https://rents.ma/en/${city}/${category}` },
      { '@type': 'ListItem', position: 4, name: type, item: `https://rents.ma/en/${city}/${category}/${type}` },
      { '@type': 'ListItem', position: 5, name: listingTitle, item: `https://rents.ma/en/${city}/${category}/${type}/${url}` },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: attributes.seller?.name || 'RENTS.ma',
    address: {
      '@type': 'PostalAddress',
      streetAddress: attributes.address || 'No Address Provided',
      addressLocality: attributes.city || city,
      addressRegion: attributes.city || '',
      postalCode: attributes.zip || 'No Postal Code',
      addressCountry: attributes.country || 'MA',
    },
    url: `https://rents.ma/en/${city}/${category}/${type}/${url}`,
    telephone: attributes.phone ? `+212${attributes.phone}` : '',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How much does it cost?',
        acceptedAnswer: { '@type': 'Answer', text: `The price is ${price} MAD per day.` },
      },
      {
        '@type': 'Question',
        name: `Where is this ${seoCategory} located?`,
        acceptedAnswer: { '@type': 'Answer', text: `This ${seoCategory} is available in ${displayCity}.` },
      },
    ],
  };
  // --- End of JSON-LD Schema Generation ---

  const seoTitleH2 = `${seoCategory} rental in ${displayCity} - cheap ${seoCategory} hire`;
  const seoH3 = `Find the perfect ${seoCategory} rental in ${displayCity}`;

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      <Script id="product-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Script id="local-business-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <Script id="faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <article style={visuallyHidden}>
        <h1>{listingTitle}</h1>
        <h2>{seoTitleH2}</h2>
        <h3>{seoH3}</h3>
        <p>{stripHtmlTags(description)}</p>
      </article>

      <section style={visuallyHidden}>
        <h4>Frequently Asked Questions</h4>
        <div>
          <h5>How much does it cost?</h5>
          <p>The price is {price} MAD per day.</p>
        </div>
        <div>
          <h5>Where is this located?</h5>
          <p>This {seoCategory} is available in {displayCity}.</p>
        </div>
      </section>

      <ListingView params={params} listingData={listingData} />
    </MainLayout>
  );
}

ListingPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};
