import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import Typography from '@mui/material/Typography';
import HomeViewCategory from 'src/sections/home/home-view-category';
import PropTypes from 'prop-types';
import Script from 'next/script';

const seoCategoryMap = {
  villa:           'Villa',
  car:             'Car',
  apartment:       'Apartment',
  motorcycle:      'Motorcycle',
  surf:            'Surf',
  transportation:  'Transportation',
  bicycle:         'Bicycle',
  boat:            'Boat',
  'airport-taxi':  'Airport taxi',
  riad:            'Riad',
  scooter:         'Scooter',
  caravan:         'Caravan',
};

const pluralCategoryMap = {
  car:               'cars',
  villa:             'villas',
  apartment:         'apartments',
  motorcycle:        'motorcycles',
  surf:              'surf',
  transportation:    'transportation',
  bicycle:           'bicycles',
  boat:              'boats',
  'airport-taxi':    'airport-taxis',
  riad:              'riads',
  scooter:           'scooters',
  caravan:           'caravans',
};

function generateItemListStructuredData(listingData, city) {
  if (!listingData?.data || !Array.isArray(listingData.data)) {
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "itemListElement": []
    };
  }

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  const itemList = listingData.data.map((listing, index) => {
    const attributes = listing?.attributes || {};
    const {
      title = 'Rental Listing',
      category = 'property',
      url = '',
      picture = null,
      price = '0',
      description = '',
    } = attributes;

    const cleanDescription = description ? description.replace(/<\/?[^>]+(>|$)/g, '').substring(0, 150) : '';

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title,
        "description": cleanDescription,
        "image": picture ? `${imageBaseUrl}${picture}` : 'https://rents.ma/android-chrome-512x512.png',
        "offers": {
          "@type": "Offer",
          "priceCurrency": attributes.currency || "MAD",
          "price": String(price),
          "availability": "https://schema.org/InStock",
          "url": `https://rents.ma/en/${city}/${category}/${category}-for-rent/${url}`
        },
        "url": `https://rents.ma/en/${city}/${category}/${category}-for-rent/${url}`
      }
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": itemList
  };
}

export async function generateMetadata({ params }) {
  const { city } = params;
  const raw = params.category;
  const singular = raw.replace(/-rentals$/, '');
  const category = pluralCategoryMap[singular] || singular;
  const seoCategory = seoCategoryMap[singular] || singular;
  const displayCity = city === 'morocco' ? 'morocco' : city;

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;

  return {
    title: `${seoCategory} rentals in ${displayCity} | Rents.ma`,
    description: `Discover top ${seoCategory} rentals options in ${displayCity}. From quality listings to trusted providers, find the best rentals available in ${displayCity}.`,
    keywords: `${seoCategory} rentals ${displayCity}, ${displayCity} ${category} for rent, Best ${seoCategory} rentals ${displayCity}, Trusted ${seoCategory} rentals in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}/${singular}-rentals`,
      title: `${seoCategory} rentals in ${displayCity} | Rents.ma`,
      description: `Explore trusted ${seoCategory} rentals options in ${displayCity} on Rents.ma. Find the best listings from trusted providers.`,
      images: [
        {
          url: categoryImage,
          width: 1200,
          height: 630,
          alt: `${seoCategory} rentals ${displayCity}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${seoCategory} rentals in ${displayCity} | Rents.ma`,
      description: `Discover top ${seoCategory} rentals options in ${displayCity} on Rents.ma. From quality listings to trusted providers, find the best rentals available in ${displayCity}.`,
      image: categoryImage,
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}/${singular}-rentals`,
      languages: {
        en: `https://rents.ma/en/${city}/${singular}-rentals`,
        fr: `https://rents.ma/fr/${city}/${singular}-rentals`,
      },
    },
  };
}

export default async function HomeCategoryPage({ params }) {
  const { city } = params;
  const raw = params.category;
  const singular = raw.replace(/-rentals$/, '');
  const category = pluralCategoryMap[singular] || singular;
  const seoCategory = seoCategoryMap[singular] || singular;
  const displayCity = city === 'morocco' ? 'morocco' : city;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "home", "item": "https://rents.ma/en" },
      { "@type": "ListItem", "position": 2, "name": city, "item": `https://rents.ma/en/${city}` },
      { "@type": "ListItem", "position": 3, "name": category, "item": `https://rents.ma/en/${city}/${singular}-rentals` },
    ]
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}/${category}?page=1`;
  const authToken = cookies().get('authToken')?.value;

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
    const response = await fetch(listingEndpoint, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch category data: ${response.status}`);
    }

    const listingData = await response.json();
    const itemListStructuredData = generateItemListStructuredData(listingData, city);

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": `How do I book ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Search for available ${seoCategory} in ${displayCity}, pick your dates, select any add-ons (insurance, GPS, etc.), then complete payment. You’ll receive instant confirmation via email and SMS.`
          }
        },
        {
          "@type": "Question",
          "name": `What documents do I need to rent a ${seoCategory}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `You’ll need a valid driver’s license (for vehicles) or government-issued ID, plus a credit/debit card for the security deposit.`
          }
        },
        {
          "@type": "Question",
          "name": `Is a security deposit required for ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Yes. A refundable security deposit is held on your card or collected in cash at pickup. Once the item is returned in good condition, the deposit is fully released.`
          }
        }
      ]
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="category-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              "@id": `https://rents.ma/en/${city}/${singular}-rentals/#webpage`,
              name: `${seoCategory} rentals in ${displayCity} | Rents.ma`,
              url: `https://rents.ma/en/${city}/${singular}-rentals`,
              description: `Explore the best ${seoCategory} rentals in ${displayCity}. Discover trusted listings and providers on RENTS.ma.`,
            }),
          }}
        />

        <Script id="breadcrumb-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
        <Script id="itemlist-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }} />
        <Script id="faq-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

        {/* Semantic H1 explicitly accessible to SEO Crawlers cleanly without layout shifting */}
        <h1 style={{ display: 'none' }}>{`${seoCategory} rentals in ${displayCity}`}</h1>

        <HomeViewCategory listingData={listingData} params={params} category={category} />
      </MainLayout>
    );

  } catch (error) {
    console.error('Error fetching Listing data:', error);
    return (
      <MainLayout headerOnDark headerColor="white">
        <HomeViewCategory params={params} listingData={null} category={category} />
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
