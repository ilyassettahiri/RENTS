import MainLayout from 'src/layouts/main';



import axios from 'axios';

import { cookies } from 'next/headers';


import HomeViewCategory from 'src/sections/home/home-view-category';
import PropTypes from 'prop-types';
import Script from 'next/script';


const seoCategoryMap = {
  villas:          'Villa',
  cars:            'Car',
  apartments:      'Apartment',
  motorcycles:     'Motorcycle',
  surf:            'Surf',
  transportation:  'Transportation',
  bicycles:        'Bicycle',
  boats:           'Boat',
  'airport-taxis': 'Airport taxi',
  riads:           'Riad',
  scooters:        'Scooter',
  diving:          'Diving',
  trucks:          'Truck',
  caravans:        'Caravan',
  clothes:         'Clothing',
  engins:          'Engin',
  drones:          'Drone',
  offices:         'Office',
  'electrical-tools': 'Electrical tool',
  football:        'Football',
  tennis:          'Tennis',
  furniture:       'Furniture',
  gaming:          'Gaming',
  golf:            'Golf',
  'home-appliances': 'Home appliance',
  jewelry:         'Jewelry',
  ladders:         'Ladder',
  lighting:        'Lighting',
  books:           'Book',
  shops:           'Shop',
  houses:          'House',
  'mechanical-tools': 'Mechanical tool',
  boxing:          'Boxing',
  cameras:         'Camera',
  tents:           'Tent',
  lands:           'Land',
  audio:           'Audio',
  tablets:         'Tablet',
  laptops:         'Laptop',
  'sound-systems': 'Sound system',
  routers:         'Router',
  chargers:        'Charger',
  gym:             'Gym',
  musical:         'Musical instrument',
  'power-tools':   'Power tool',
  'pressure-washers': 'Pressure washer',
  printers:        'Printer',
  hunting:         'Hunting',
  billiard:        'Billiard',
};

const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')       // spaces → dashes
    .replace(/[^\w-]/g, '');    // keep only letters/numbers/dashes

// Build inverse map: "singular-rentals" -> plural key
const rentalsToPlural = Object.fromEntries(
  Object.entries(seoCategoryMap).map(
    ([plural, singular]) => [
      `${slugify(singular)}-rentals`, // slugified singular + suffix
      plural
    ]
  )
);


function normalizeCategory(slug) {
  if (slug.endsWith('-for-rent')) {
    return slug.replace(/-for-rent$/, '');
  }
  if (slug.endsWith('-rentals')) {
    return rentalsToPlural[slug] || slug.replace(/-rentals$/, '');
  }
  return slug;
}

function generateItemListStructuredData(listingData, city) {
  // Assuming you have a base URL for images (update if needed)
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  const itemList = listingData.data.map((listing, index) => {
    const {
      title,
      category,
      url,
      picture,
      price,
      description,
      currency,
    } = listing.attributes;

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title,
        "description": description,
        "image": picture ? imageBaseUrl + picture : null,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "MAD",
          "price": price,
          "availability": "https://schema.org/InStock",
          "url": `https://rents.ma/en/${city}/${category}/${url}`
        },
        "url": `https://rents.ma/en/${city}/${category}/${url}`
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
  const category = normalizeCategory(raw);

  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  const seoCategory = seoCategoryMap[category] || category;


  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;

  return {
    title: `${seoCategory} rentals in ${displayCity} morocco from $10/day | Rents.ma`,
    description: `Discover top ${seoCategory} rentals options in ${displayCity}. From quality listings to trusted providers, find the best rentals available in ${displayCity}.`,
    keywords: `${seoCategory} rentals ${displayCity}, ${displayCity} ${category} for rent, Best ${seoCategory} rentals ${displayCity}, Trusted ${seoCategory} rentals in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}/${category}-rentals`,
      title: `${seoCategory} rentals in ${displayCity} morocco from $8/day | Rents.ma`,
      description: `Explore trusted ${seoCategory} rentals options in ${displayCity} on Rents.ma. Find the best listings from trusted providers.`,
      images: [
        {
          url: categoryImage, // Replace with a category-specific or generic image
          width: 1200,
          height: 630,
          alt: `${seoCategory} rentals ${displayCity}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${seoCategory} rentals in ${displayCity} morocco from $8/day | Rents.ma`,
      description: `Discover top ${seoCategory} rentals options in ${displayCity} on Rents.ma. From quality listings to trusted providers, find the best rentals available in ${displayCity}.`,
      image: categoryImage, // Replace with a category-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}/${category}-for-rent`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}-for-rent`,
        ar: `https://rents.ma/ar/${city}/${category}-for-rent`,
        fr: `https://rents.ma/fr/${city}/${category}-for-rent`,
      },
    },
  };
}


















export default async function HomeCategoryPage({ params }) {



  const { city } = params;
  const raw = params.category;
  const category = normalizeCategory(raw);

  const displayCity = city === 'all-morocco' ? 'all morocco' : city;
  const seoCategory = seoCategoryMap[category] || category;

  const seoTitle= `${seoCategory} rentals in ${displayCity} – Rents.ma`;

  const seoDescription = `Explore top ${seoCategory} rentals in ${displayCity} on Rents.ma. From quality listings to trusted providers, find the best ${seoCategory} rentals available.`;


  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://rents.ma/en"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": city,
        "item": `https://rents.ma/en/${city}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": category,
        "item": `https://rents.ma/en/${city}/${category}`
      },

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}/${category}?page=1`;

  const authToken = cookies().get('authToken')?.value;


  try {
    // Fetch job data server-side
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    const listingData = response.data;


    const itemListStructuredData = generateItemListStructuredData(listingData, city);


    return (


      <MainLayout headerOnDark headerColor="white">
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="category-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: `${seoCategory} rentals in ${displayCity} morocco from $8/day | Rents.ma`,
              url: `https://rents.ma/en/${city}/${category}-for-rent`,
              description: `Explore the best ${seoCategory} rentals in ${displayCity}. Discover trusted listings and providers on RENTS.ma.`,

            }),
          }}
        />


                {/* Breadcrumb Structured Data */}
          <Script
            type="application/ld+json"
            id="breadcrumb-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(breadcrumbSchema),
            }}
          />


          <Script
            type="application/ld+json"
            id="itemlist-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(itemListStructuredData),
            }}
          />

        {/* Render Category-Specific Content */}
        <HomeViewCategory listingData={listingData} params={params} category={category} seoDescription={seoDescription}  seoTitle={seoTitle} />
      </MainLayout>


    );



  } catch (error) {
    console.error('Error fetching Listing data:', error);


    return <HomeViewCategory params={params} listingData={null} category={category}/>;
  }
}







HomeCategoryPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,


  }).isRequired,
};

