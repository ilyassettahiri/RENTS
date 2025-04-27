import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ActivitiesListViewCity from 'src/sections/activities-list/activities-list-view-city';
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
          "url": `https://rents.ma/en/activities/${city}/${url}`
        },
        "url": `https://rents.ma/en/activities/${city}/${url}`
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
    title: `Best Activities in ${displayCity} - Trusted Experiences on Rents.ma`,
    description:
      `Discover the best activities in ${displayCity} on Rents.ma. From cultural tours to adventure excursions, explore top experiences and book your next adventure with trusted listings.`,
    keywords: `Best activities in ${displayCity}, Cultural tours in ${displayCity}, Adventure activities in ${displayCity}, Trusted experiences in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/activities/${city}`,
      title: `Best Activities in ${displayCity} - Trusted Experiences on Rents.ma`,
      description:
        `Explore the finest experiences in ${displayCity}. Discover top-rated activities and book your next adventure with trusted listings on Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Best Activities in ${displayCity} - Trusted Experiences on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Best Activities in ${displayCity} - Trusted Experiences on Rents.ma`,
      description:
        `Discover top-rated activities in ${displayCity}. Find cultural tours, adventure excursions, and more with trusted listings on Rents.ma.`,
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/en/activities/${city}`,
      languages: {
        en: `https://rents.ma/en/activities/${city}`,
        ar: `https://rents.ma/ar/activities/${city}`,
        fr: `https://rents.ma/fr/activities/${city}`,
      },
    },
  };
}

export default async function ActivitiesPageCity ({ params }) {
  const { city } = params;
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  const seoTitle = `Best Activities in ${displayCity} - Trusted Experiences on Rents.ma`;
  const seoDescription = `Looking for the best activities in ${displayCity}? Explore a variety of top-rated experiences on Rents.ma—from cultural tours to adventure excursions—and book your next adventure with trusted listings.`;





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
        "name": "activities",
        "item": `https://rents.ma/en/activities`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/en/activities/${city}`
      },

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchactivitie/${city}?page=1`;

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
            id="activities-city-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `Best Activities in ${displayCity} | Rents.ma`,
                url: `https://rents.ma/en/activities/${city}`,
                description: `Discover the best activities in ${displayCity}. Explore top-rated experiences and book your next adventure with trusted listings on Rents.ma.`,
                mainEntity: {
                  "@type": "ItemList",
                  itemListElement: [
                    {
                      "@type": "ListItem",
                      position: 1,
                      name: 'Cultural Tours',
                      url: `https://rents.ma/en/activities/${city}/cultural-tours`,
                    },
                    {
                      "@type": "ListItem",
                      position: 2,
                      name: 'Adventure Activities',
                      url: `https://rents.ma/en/activities/${city}/adventure-activities`,
                    },
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: 'Local Experiences',
                      url: `https://rents.ma/en/activities/${city}/local-experiences`,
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


          <ActivitiesListViewCity listingData={listingData} params={params} seoDescription={seoDescription} seoTitle={seoTitle} />
        </MainLayout>
      );




        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ActivitiesListViewCity params={params} listingData={null} />;
  }



};

ActivitiesPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};

