import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import HomeViewCategory from 'src/sections/home/home-view-category';
import PropTypes from 'prop-types';
import Script from 'next/script';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';

// Format slugs like "taghazout" -> "Taghazout", "airport-taxi" -> "Airport Taxi"
const formatLabel = (str = '') =>
  str
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

const seoCategoryMap = {
  villa: 'Villa',
  car: 'Car',
  apartment: 'Apartment',
  motorcycle: 'Motorcycle',
  surf: 'Surf Gear',
  transportation: 'Transportation',
  bicycle: 'Bicycle',
  boat: 'Boat',
  'airport-taxi': 'Airport Taxi',
  riad: 'Riad',
  scooter: 'Scooter',
  caravan: 'Caravan',
};

const pluralCategoryMap = {
  car: 'cars',
  villa: 'villas',
  apartment: 'apartments',
  motorcycle: 'motorcycles',
  surf: 'surf',
  transportation: 'transportation',
  bicycle: 'bicycles',
  boat: 'boats',
  'airport-taxi': 'airport-taxis',
  riad: 'riads',
  scooter: 'scooters',
  caravan: 'caravans',
};

function generateItemListStructuredData(listingData, citySlug, categorySlug) {
  if (!listingData?.data || !Array.isArray(listingData.data) || listingData.data.length === 0) {
    return null;
  }

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || `${SITE_URL}/static/`;

  const itemList = listingData.data.map((listing, index) => {
    const attributes = listing?.attributes || {};
    const {
      title = 'Rental Listing',
      slug = listing?.id || index,
      picture = null,
      price = '0',
      description = '',
      currency = 'MAD',
    } = attributes;

    const cleanDescription = description
      ? description.replace(/<\/?[^>]+(>|$)/g, '').substring(0, 160)
      : `Rent ${title} in ${formatLabel(citySlug)} on RENTS.ma`;

    const itemUrl = `${SITE_URL}/en/${citySlug}/${categorySlug}/${slug}`;
    const imageUrl = picture
      ? (picture.startsWith('http') ? picture : `${imageBaseUrl}${picture}`)
      : `${SITE_URL}/og-image.png`;

    return {
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: title,
        description: cleanDescription,
        image: imageUrl,
        url: itemUrl,
        offers: {
          '@type': 'Offer',
          priceCurrency: currency,
          price: String(price),
          availability: 'https://schema.org/InStock',
          url: itemUrl,
        },
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: itemList,
  };
}

export async function generateMetadata({ params }) {
  const { city } = params;
  const rawCategory = params.category;
  const singular = rawCategory.replace(/-rentals$/, '');

  const categoryPlural = pluralCategoryMap[singular] || singular;
  const formattedCategory = seoCategoryMap[singular] || formatLabel(singular);
  const formattedCity = formatLabel(city);

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL || SITE_URL}/categoriescover/${categoryPlural}.jpg`;

  const title = `${formattedCategory} Rentals in ${formattedCity} | RENTS.ma`;
  const description = `Find top-rated ${formattedCategory.toLowerCase()} rentals in ${formattedCity}, Morocco. Compare prices, check availability, and book verified listings directly on RENTS.ma.`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: [
      `${formattedCategory} rentals ${formattedCity}`,
      `Rent a ${formattedCategory.toLowerCase()} in ${formattedCity}`,
      `Best ${formattedCategory.toLowerCase()} hire ${formattedCity}`,
      `Cheap ${formattedCategory.toLowerCase()} rental ${formattedCity}`,
      `${formattedCity} rental marketplace`,
    ],
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `${SITE_URL}/en/${city}/${singular}-rentals`,
      title,
      description,
      images: [
        {
          url: categoryImage,
          width: 1200,
          height: 630,
          alt: `${formattedCategory} rentals in ${formattedCity}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [categoryImage],
    },
    alternates: {
      canonical: `${SITE_URL}/en/${city}/${singular}-rentals`,
      languages: {
        en: `${SITE_URL}/en/${city}/${singular}-rentals`,
        fr: `${SITE_URL}/fr/${city}/${singular}-rentals`,
        'x-default': `${SITE_URL}/en/${city}/${singular}-rentals`,
      },
    },
    other: {
      'geo.region': 'MA',
      'geo.placename': `${formattedCity}, Morocco`,
    },
  };
}

export default async function HomeCategoryPage({ params }) {
  const { city } = params;
  const rawCategory = params.category;
  const singular = rawCategory.replace(/-rentals$/, '');

  const categoryPlural = pluralCategoryMap[singular] || singular;
  const formattedCategory = seoCategoryMap[singular] || formatLabel(singular);
  const formattedCity = formatLabel(city);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
      { '@type': 'ListItem', position: 2, name: formattedCity, item: `${SITE_URL}/en/${city}` },
      {
        '@type': 'ListItem',
        position: 3,
        name: formattedCategory,
        item: `${SITE_URL}/en/${city}/${singular}-rentals`,
      },
    ],
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}/${categoryPlural}?page=1`;
  const authToken = cookies().get('authToken')?.value;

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
    // 1-hour cache revalidation for public category pages
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const response = await fetch(listingEndpoint, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch category data: ${response.status}`);
    }

    const listingData = await response.json();
    const itemListStructuredData = generateItemListStructuredData(listingData, city, singular);

    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: `How do I book ${formattedCategory.toLowerCase()} rentals in ${formattedCity}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Browse available ${formattedCategory.toLowerCase()} listings in ${formattedCity}, select your dates, and book directly online. You’ll receive instant confirmation and provider contact details on RENTS.ma.`,
          },
        },
        {
          '@type': 'Question',
          name: `What documents are required to rent a ${formattedCategory.toLowerCase()} in ${formattedCity}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `For vehicles (cars, scooters, motorcycles), you need a valid driver's license and passport/ID. For gear and properties, a passport or government-issued ID is required.`,
          },
        },
        {
          '@type': 'Question',
          name: `Is a security deposit required for ${formattedCategory.toLowerCase()} rentals?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Most providers require a refundable security deposit via card or cash at pickup. The deposit is released upon returning the item in good condition.`,
          },
        },
      ],
    };

    const pageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE_URL}/en/${city}/${singular}-rentals/#webpage`,
      url: `${SITE_URL}/en/${city}/${singular}-rentals`,
      name: `${formattedCategory} Rentals in ${formattedCity} | RENTS.ma`,
      description: `Explore verified ${formattedCategory.toLowerCase()} rentals in ${formattedCity}. Compare prices and book directly on RENTS.ma.`,
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/en/#website`,
      },
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        {/* Page Node */}
        <Script
          type="application/ld+json"
          id="category-page-ld"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
        />

        {/* Breadcrumb List */}
        <Script
          type="application/ld+json"
          id="category-breadcrumb-ld"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />

        {/* Dynamic Items List Schema */}
        {itemListStructuredData && (
          <Script
            type="application/ld+json"
            id="category-itemlist-ld"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }}
          />
        )}

        {/* Targeted FAQs */}
        <Script
          type="application/ld+json"
          id="category-faq-ld"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        <HomeViewCategory listingData={listingData} params={params} category={categoryPlural} />
      </MainLayout>
    );
  } catch (error) {
    console.error('Error fetching Listing data:', error);
    return (
      <MainLayout headerOnDark headerColor="white">
        <HomeViewCategory params={params} listingData={null} category={categoryPlural} />
      </MainLayout>
    );
  }
}

HomeCategoryPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};
