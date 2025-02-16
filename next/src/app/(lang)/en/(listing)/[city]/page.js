
import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';

import HomeViewCity from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';


const categories = [

  { value: 'activities', label: 'Activities' },
  { value: 'apartments', label: 'Apartments' },
  { value: 'cars', label: 'Cars' },

  { value: 'motorcycles', label: 'Motorcycles' },

  { value: 'surf', label: 'Surf' },

  { value: 'transportation', label: 'Transportation' },
  { value: 'offices', label: 'Offices' },

  { value: 'engins', label: 'Engins' },


  { value: 'bicycles', label: 'Bicycles' },
  { value: 'villas', label: 'Villas' },

  { value: 'boats', label: 'Boats' },

  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'riads', label: 'Riads' },

  { value: 'scooters', label: 'Scooters' },
  { value: 'diving', label: 'Diving' },
  { value: 'trucks', label: 'Trucks' },
  { value: 'caravans', label: 'Caravans' },

  { value: 'clothes', label: 'Clothes' },

  { value: 'drones', label: 'Drones' },
  { value: 'eclairage', label: 'Eclairage' },
  { value: 'electrical-tools', label: 'Electrical Tools' },
  { value: 'football', label: 'Football' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'golf', label: 'Golf' },
  { value: 'home-appliances', label: 'Home Appliances' },

  { value: 'jewelry', label: 'Jewelry' },
  { value: 'ladders', label: 'Ladders' },

  { value: 'lighting', label: 'Lighting' },
  { value: 'books', label: 'Books' },
  { value: 'shops', label: 'Shops' },
  { value: 'houses', label: 'Houses' },
  { value: 'mechanical-tools', label: 'Mechanical Tools' },
  { value: 'restaurants', label: 'Restaurants' },




  { value: 'boxing', label: 'Boxing' },

  { value: 'cameras', label: 'Cameras' },



  { value: 'tents', label: 'Tents' },
  { value: 'lands', label: 'Lands' },
  { value: 'audio', label: 'Audio' },
  { value: 'tablets', label: 'Tablets' },
  { value: 'laptops', label: 'Laptops' },
  { value: 'sound-systems', label: 'Sound Systems' },
  { value: 'routers', label: 'Routers' },
  { value: 'chargers', label: 'Chargers' },
  { value: 'gym', label: 'Gym' },
  { value: 'musical', label: 'Musical' },
  { value: 'photography', label: 'Photography' },
  { value: 'power-tools', label: 'Power Tools' },
  { value: 'pressure-washers', label: 'Pressure Washers' },
  { value: 'printers', label: 'Printers' },
  { value: 'hunting', label: 'Hunting' },
  { value: 'billiard', label: 'Billiard' }
];


const generateListItems = (categoriess, city) =>
  categoriess.map((categoryy, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `${categoryy.label} for rent`, // Adjust this text for each specific language script
    url: `https://rents.ma/en/${city}/${categoryy.value}/${categoryy.value}-for-rent`, // Locale removed
}));

export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;

  return {
    title: `Explore Rentals in ${displayCity} - Cars, Equipment, and More | RENTS.ma`,
    description: `Discover the best rental options in ${displayCity} with RENTS.ma. Rent vehicles, tools, electronics, and more from trusted providers.`,
    keywords: `Rentals in ${displayCity}, Car rentals in ${displayCity}, Equipment rentals in ${displayCity}, Tools for rent in ${displayCity}, Electronics rentals in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}`,
      title: `Explore Rentals in ${displayCity} - Cars, Equipment, and More | RENTS.ma`,
      description: `Discover the best rental options in ${displayCity} with RENTS.ma. Rent vehicles, tools, electronics, and more from trusted providers.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
          width: 1200,
          height: 630,
          alt: `Explore Rentals in ${displayCity} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Explore Rentals in ${displayCity} - Cars, Equipment, and More | RENTS.ma`,
      description: `Discover the best rental options in ${displayCity} with RENTS.ma. Rent vehicles, tools, electronics, and more from trusted providers.`,
      image: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}`,
      languages: {
        en: `https://rents.ma/en/${city}`,
        ar: `https://rents.ma/ar/${city}`,
        fr: `https://rents.ma/fr/${city}`,
      },
    },
  };
}











export default async function HomeCityPage({ params }) {



  const { city } = params;
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;

  const seoTitle = `Explore the Best Rentals in ${displayCity} - Cars, Tools, Electronics & More | RENTS.ma`;

  const seoDescription = `Looking for reliable rental options in ${displayCity}?
  Discover a wide range of premium rentals including cars, tools, electronics, and more on RENTS.ma.
  Compare listings, check availability, and connect with trusted providers in ${displayCity} for both short-term
  and long-term rentals. Whether you need vehicles for travel, equipment for events, or professional tools,
  RENTS.ma is your go-to marketplace for secure and quality rentals. Book directly or contact providers via phone
  or secure chat for hassle-free transactions.`;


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
    ]
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}?page=1`;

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
            id="city-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `Rentals in ${displayCity} | RENTS.ma`,
                url: `https://rents.ma/en/${city}`,
                description: `Find cars, tools, electronics, and more for rent in ${displayCity}. Trusted providers on RENTS.ma.`,
                mainEntity: {
                  "@type": "ItemList",

                  itemListElement: generateListItems(categories, city),

                },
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





          {/* Render City-Specific Content */}
          <HomeViewCity listingData={listingData} params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
      </MainLayout>


    );



  } catch (error) {
    console.error('Error fetching Listing data:', error);


    return <HomeViewCity params={params} listingData={null} />;
  }


}






HomeCityPage.propTypes = {
  params: PropTypes.shape({

    city: PropTypes.string.isRequired,


  }).isRequired,
};

