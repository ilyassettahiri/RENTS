import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import RestaurantsListViewCity from 'src/sections/restaurants-list/restaurants-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------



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
      currency,
    } = listing.attributes;

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title,
        "image": picture ? imageBaseUrl + picture : null,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "MAD",
          "price": price,
          "availability": "https://schema.org/InStock",
          "url": `https://rents.ma/en/restaurants/${city}/${url}`
        },
        "url": `https://rents.ma/en/restaurants/${city}/${url}`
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
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  return {
    title: `Best Restaurants in ${displayCity} - Explore Top Dining Spots on Rents.ma`,
    description: `Discover the best restaurants in ${displayCity} on Rents.ma. Find fine dining, local eateries, and top-rated culinary experiences. Book your next meal with trusted listings today!`,
    keywords: `Best restaurants in ${displayCity}, Fine dining in ${displayCity}, Local eateries in ${displayCity}, Top-rated restaurants ${displayCity}, Trusted restaurants on Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/restaurants/${city}`,
      title: `Best Restaurants in ${displayCity} - Explore Top Dining Spots on Rents.ma`,
      description: `Explore the finest dining experiences in ${displayCity}. Discover top-rated restaurants and book your next meal with trusted listings on Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Best Restaurants in ${displayCity} - Explore Top Dining Spots on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Best Restaurants in ${displayCity} - Explore Top Dining Spots on Rents.ma`,
      description: `Explore the finest dining experiences in ${displayCity}. Discover top-rated restaurants and book your next meal with trusted listings on Rents.ma.`,
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/en/restaurants/${city}`,
      languages: {
        en: `https://rents.ma/en/restaurants/${city}`,
        ar: `https://rents.ma/ar/restaurants/${city}`,
        fr: `https://rents.ma/fr/restaurants/${city}`,
      },
    },
  };
}

export default async function RestaurantsPageCity ({ params }) {
  const { city } = params;
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  const seoTitle = `Best Restaurants in ${displayCity} - Explore Top Dining Spots on Rents.ma`;

  const seoDescription = `Looking for the best restaurants in ${displayCity}? Explore a variety of top-rated dining spots on Rents.ma. From traditional Moroccan cuisine to fine dining experiences, find and book your next meal with trusted listings in ${displayCity}.`;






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

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchrestaurant/${city}?page=1`;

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
          <Script
            type="application/ld+json"
            id="restaurants-city-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `Best Restaurants in ${displayCity} | Rents.ma`,
                url: `https://rents.ma/en/restaurants/${city}`,
                description: `Discover the best restaurants in ${displayCity}. Explore fine dining and local favorites on Rents.ma.`,
                mainEntity: {
                  "@type": "ItemList",
                  itemListElement: [
                    {
                      "@type": "ListItem",
                      position: 1,
                      name: 'Moroccan Cuisine Restaurants',
                      url: `https://rents.ma/en/restaurants/${city}/moroccan-cuisine`,
                    },
                    {
                      "@type": "ListItem",
                      position: 2,
                      name: 'Fine Dining Spots',
                      url: `https://rents.ma/en/restaurants/${city}/fine-dining`,
                    },
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: 'Local Eateries',
                      url: `https://rents.ma/en/restaurants/${city}/local-eateries`,
                    },
                  ],
                },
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

            <Script
              type="application/ld+json"
              id="itemlist-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify(itemListStructuredData),
              }}
            />


          <RestaurantsListViewCity listingData={listingData} params={params} seoDescription={seoDescription} seoTitle={seoTitle} />
        </MainLayout>
      );




        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <RestaurantsListViewCity params={params} listingData={null} />;
  }



};

RestaurantsPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};

