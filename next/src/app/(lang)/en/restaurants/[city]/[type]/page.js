import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import RestaurantsListViewType from 'src/sections/restaurants-list/restaurants-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  return {
    title: `Best ${type} Restaurants in ${displayCity} - Explore Top Dining Spots on Rents.ma`,
    description: `Discover the best ${type} restaurants in ${displayCity} on Rents.ma. Explore top-rated dining experiences and book your next meal with trusted listings today!`,
    keywords: `Best ${type} restaurants in ${displayCity}, Fine dining ${type} in ${displayCity}, Local ${type} eateries ${displayCity}, Top-rated ${type} restaurants ${displayCity}, Trusted ${type} restaurants on Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/restaurants/${city}/${type}`,
      title: `Best ${type} Restaurants in ${displayCity} - Explore Top Dining Spots on Rents.ma`,
      description: `Explore the finest ${type} dining experiences in ${displayCity}. Discover top-rated restaurants and book your next meal with trusted listings on Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Best ${type} Restaurants in ${displayCity} - Explore Top Dining Spots on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Best ${type} Restaurants in ${displayCity} - Explore Top Dining Spots on Rents.ma`,
      description: `Explore the finest ${type} dining experiences in ${displayCity}. Discover top-rated restaurants and book your next meal with trusted listings on Rents.ma.`,
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/en/restaurants/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/restaurants/${city}/${type}`,
        ar: `https://rents.ma/ar/restaurants/${city}/${type}`,
        fr: `https://rents.ma/fr/restaurants/${city}/${type}`,
      },
    },
  };
}

export default async function RestaurantsPageType ({ params }) {
  const { city, type } = params;
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  const seoTitle = `Best ${type} Restaurants in ${displayCity} - Explore Top Dining Spots on Rents.ma`;

  const seoDescription = `Looking for the best ${type} restaurants in ${displayCity}? Discover top-rated dining experiences on Rents.ma. From local favorites to fine dining, explore the best culinary spots and book your next meal with trusted listings.`;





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
        "name": "restaurants",
        "item": `https://rents.ma/en/restaurants`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/en/restaurants/${city}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/en/restaurants/${city}/${type}`
      },

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchrestaurant/${city}/${type}?page=1`;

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
          <Script
            type="application/ld+json"
            id="restaurants-type-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `Best ${type} Restaurants in ${displayCity} | Rents.ma`,
                url: `https://rents.ma/en/restaurants/${city}/${type}`,
                description: `Explore the best ${type} restaurants in ${displayCity} on Rents.ma. Find top-rated dining experiences and book your next meal with trusted listings.`,
              }),
            }}
          />





            <Script
              type="application/ld+json"
              id="breadcrumb-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify(breadcrumbSchema),
              }}
            />




          <RestaurantsListViewType listingData={listingData} params={params} seoDescription={seoDescription} seoTitle={seoTitle} />
        </MainLayout>
      );




        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <RestaurantsListViewType params={params} listingData={null} />;
  }

};

RestaurantsPageType.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

