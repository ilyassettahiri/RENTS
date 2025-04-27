import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ToursListViewType from 'src/sections/tours-list/tours-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  return {
    title: `Best ${type} Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
    description: `Discover the best ${type} tours in ${displayCity} on Rents.ma. Explore top-rated travel experiences and book your next journey with trusted listings today!`,
    keywords: `Best ${type} tours in ${displayCity}, Top ${type} tours in ${displayCity}, ${type} travel experiences ${displayCity}, Trusted ${type} tours on Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/tours/${city}/${type}`,
      title: `Best ${type} Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
      description: `Explore the finest ${type} travel experiences in ${displayCity}. Discover top-rated tours and book your next journey with trusted listings on Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Best ${type} Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Best ${type} Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
      description: `Explore the finest ${type} travel experiences in ${displayCity}. Discover top-rated tours and book your next journey with trusted listings on Rents.ma.`,
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/en/tours/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/tours/${city}/${type}`,
        ar: `https://rents.ma/ar/tours/${city}/${type}`,
        fr: `https://rents.ma/fr/tours/${city}/${type}`,
      },
    },
  };
}

export default async function ToursPageType ({ params }) {
  const { city, type } = params;
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  const seoTitle = `Best ${type} Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`;
  const seoDescription = `Looking for the best ${type} tours in ${displayCity}? Discover top-rated travel experiences on Rents.ma. From local favorites to premium excursions, explore the best travel options and book your next journey with trusted listings.`;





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
        "name": "tours",
        "item": `https://rents.ma/en/tours`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/en/tours/${city}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/en/tours/${city}/${type}`
      },

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchtour/${city}/${type}?page=1`;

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
            id="tours-type-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `Best ${type} Tours in ${displayCity} | Rents.ma`,
                url: `https://rents.ma/en/tours/${city}/${type}`,
                description: `Explore the best ${type} tours in ${displayCity} on Rents.ma. Find top-rated travel experiences and book your next journey with trusted listings.`,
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




          <ToursListViewType listingData={listingData} params={params} seoDescription={seoDescription} seoTitle={seoTitle} />
        </MainLayout>
      );




        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ToursListViewType params={params} listingData={null} />;
  }

};

ToursPageType.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

