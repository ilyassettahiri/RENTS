import MainLayout from 'src/layouts/main';

import HomeViewType from 'src/sections/home/home-view-city';


import axios from 'axios';

import { cookies } from 'next/headers';


import Script from 'next/script';

import PropTypes from 'prop-types';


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

export async function generateMetadata({ params }) {
  const { city, type } = params;
  const category = params.category.replace('-for-rent', '');

  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  const seoCategory = seoCategoryMap[category] || category;

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;

  return {
    title: `${seoCategory} rentals in ${displayCity} State from $10/day | Rents.ma`,
    description: `Explore top listings for ${seoCategory} rentals in ${displayCity} on Rents.ma. Find quality options and trusted providers to meet your needs in ${displayCity}.`,
    keywords: `${category} rentals in ${displayCity}, ${displayCity} ${category} for rent, Best ${category} rentals in ${displayCity}, Trusted ${category} rentals ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}/${category}/${type}`,
      title: `Find ${category} for Rent in ${displayCity} - Rents.ma`,
      description: `Explore trusted listings for ${category} rentals in ${displayCity}. Find quality options from trusted providers on Rents.ma.`,
      images: [
        {
          url: categoryImage, // Replace with a type-specific or generic image
          width: 1200,
          height: 630,
          alt: `Find ${category} for Rent in ${displayCity} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Find ${category} for Rent in ${displayCity} - Rents.ma`,
      description: `Discover top ${category} rental options in ${displayCity} on Rents.ma. From quality listings to trusted providers, find the best rentals available in ${displayCity}.`,
      image: categoryImage, // Replace with a type-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}/${category}/${type}`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}/${type}`,
        ar: `https://rents.ma/ar/${city}/${category}/${type}`,
        fr: `https://rents.ma/fr/${city}/${category}/${type}`,
      },
    },
  };
}

















export default async function HomeTypePage({ params }) {



  const { city, category, type } = params;
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  const seoTitle= `Find ${category} for Rent in ${displayCity} - Explore a wide selection of premium ${category} rental options on RENTS.m`;

  const seoDescription = `Looking to find the best ${category} for rent in ${displayCity}?
  Explore a wide selection of premium ${category} rental options on Rents.ma, the leading platform for rentals in Morocco.
  Whether you need short-term or long-term rentals, Rents.ma connects you with trusted providers offering quality listings
  in ${displayCity}. Compare prices, check availability, and discover exclusive offers from verified owners and agencies.
  Contact providers directly via phone or use the secure chat feature to book your rental with confidence.`;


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
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/en/${city}/${category}/${type}`
      },

    ]
  };




  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}/${category}/${type}?page=1`;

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




    return (


      <MainLayout headerOnDark headerColor="white">
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="type-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: `${category} Rentals in ${displayCity} | Rents.ma`,
              url: `https://rents.ma/en/${city}/${category}/${type}`,
              description: `Explore the best ${category} rentals in ${displayCity}. Discover trusted listings and providers on Rents.ma.`,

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


        {/* Render Type-Specific Content */}
        <HomeViewType listingData={listingData} params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
      </MainLayout>


    );



  } catch (error) {
    console.error('Error fetching Listing data:', error);


    return <HomeViewType params={params} listingData={null} />;
  }
}









HomeTypePage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,

  }).isRequired,
};

