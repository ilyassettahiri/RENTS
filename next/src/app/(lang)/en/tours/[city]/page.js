import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ToursListViewCity from 'src/sections/tours-list/tours-list-view-city';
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
          "url": `https://rents.ma/en/tours/${city}/${url}`
        },
        "url": `https://rents.ma/en/tours/${city}/${url}`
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
    title: `Best Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
    description: `Discover the best tours in ${displayCity} on Rents.ma. Find exciting travel experiences, local adventures, and top-rated excursions. Book your next journey with trusted listings today!`,
    keywords: `Best tours in ${displayCity}, Exciting tours in ${displayCity}, Local adventures in ${displayCity}, Top-rated tours in ${displayCity}, Trusted tours on Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/tours/${city}`,
      title: `Best Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
      description: `Explore the finest travel experiences in ${displayCity}. Discover top-rated tours and book your next journey with trusted listings on Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Best Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Best Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
      description: `Explore the finest travel experiences in ${displayCity}. Discover top-rated tours and book your next journey with trusted listings on Rents.ma.`,
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/en/tours/${city}`,
      languages: {
        en: `https://rents.ma/en/tours/${city}`,
        ar: `https://rents.ma/ar/tours/${city}`,
        fr: `https://rents.ma/fr/tours/${city}`,
      },
    },
  };
}

export default async function ToursPageCity ({ params }) {
  const { city } = params;
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  const seoTitle = `Best Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`;

  const seoDescription = `Looking for the best tours in ${displayCity}? Explore a variety of top-rated travel experiences on Rents.ma. From cultural excursions to adventure trips, find and book your next journey with trusted listings in ${displayCity}.`;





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
        "name": "Tours",
        "item": `https://rents.ma/en/tours`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/en/tours/${city}`
      },

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchtour/${city}?page=1`;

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
            id="tours-city-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `Best Tours in ${displayCity} | Rents.ma`,
                url: `https://rents.ma/en/tours/${city}`,
                description: `Discover the best tours in ${displayCity}. Explore exciting travel experiences and local adventures on Rents.ma.`,
                mainEntity: {
                  "@type": "ItemList",
                  itemListElement: [
                    {
                      "@type": "ListItem",
                      position: 1,
                      name: 'cultural-tours',
                      url: `https://rents.ma/en/restaurants/${city}/cultural-tours`,
                    },
                    {
                      "@type": "ListItem",
                      position: 2,
                      name: 'Adventure Tours',
                      url: `https://rents.ma/en/restaurants/${city}/adventure-tours`,
                    },
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: 'Local Excursions',
                      url: `https://rents.ma/en/restaurants/${city}/local-excursions`,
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


          <ToursListViewCity listingData={listingData} params={params} seoDescription={seoDescription} seoTitle={seoTitle} />
        </MainLayout>
      );




        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ToursListViewCity params={params} listingData={null} />;
  }



};

ToursPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};

