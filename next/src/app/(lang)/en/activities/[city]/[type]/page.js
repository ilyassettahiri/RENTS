import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ActivitiesListViewType from 'src/sections/activities-list/activities-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  return {
    title: `Best ${type} Activities in ${displayCity} - Explore Top Experiences on Rents.ma`,
    description: `Discover the best ${type} activities in ${displayCity} on Rents.ma. Explore top-rated experiences and book your next adventure with trusted listings today!`,
    keywords: `Best ${type} activities in ${displayCity}, Top ${type} experiences in ${displayCity}, Local ${type} events in ${displayCity}, Trusted ${type} activities on Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/activities/${city}/${type}`,
      title: `Best ${type} Activities in ${displayCity} - Explore Top Experiences on Rents.ma`,
      description: `Explore the finest ${type} activities in ${displayCity}. Discover top-rated experiences and book your next adventure with trusted listings on Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Best ${type} Activities in ${displayCity} - Explore Top Experiences on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Best ${type} Activities in ${displayCity} - Explore Top Experiences on Rents.ma`,
      description: `Explore the finest ${type} activities in ${displayCity}. Discover top-rated experiences and book your next adventure with trusted listings on Rents.ma.`,
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/en/activities/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/activities/${city}/${type}`,
        ar: `https://rents.ma/ar/activities/${city}/${type}`,
        fr: `https://rents.ma/fr/activities/${city}/${type}`,
      },
    },
  };
}

export default async function ActivitiesPageType ({ params }) {
  const { city, type } = params;
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  const seoTitle = `Best ${type} Activities in ${displayCity} - Explore Top Experiences on Rents.ma`;
  const seoDescription = `Looking for the best ${type} activities in ${displayCity}? Discover top-rated experiences on Rents.ma. From local favorites to premium adventures, explore the best options and book your next journey with trusted listings.`;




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
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/en/activities/${city}/${type}`
      },

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchactivitie/${city}/${type}?page=1`;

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
                name: `Best ${type} activities in ${displayCity} | Rents.ma`,
                url: `https://rents.ma/en/activities/${city}/${type}`,
                description: `Explore the best ${type} activities in ${displayCity} on Rents.ma. Discover top-rated experiences and book your next adventure with trusted listings.`,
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




          <ActivitiesListViewType listingData={listingData} params={params} seoDescription={seoDescription} seoTitle={seoTitle} />
        </MainLayout>
      );




        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ActivitiesListViewType params={params} listingData={null} />;
  }

};

ActivitiesPageType.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

