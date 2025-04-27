import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ToursListViewType from 'src/sections/tours-list/tours-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  return {
    title: `Meilleurs ${type} Tours à ${displayCity} - Découvrez les Expériences de Voyage sur Rents.ma`,
    description: `Découvrez les meilleurs ${type} tours à ${displayCity} sur Rents.ma. Profitez d'une expérience de voyage unique avec des circuits de confiance.`,
    keywords: `Tours ${type} à ${displayCity}, Excursions ${type} à ${displayCity}, Meilleurs tours au Maroc, Circuits ${type} à ${displayCity}, Expériences de voyage ${type} à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/tours/${city}/${type}`,
      title: `Meilleurs ${type} Tours à ${displayCity} - Découvrez les Expériences de Voyage sur Rents.ma`,
      description: `Découvrez les meilleurs ${type} tours à ${displayCity}. Réservez et explorez des expériences de voyage exceptionnelles avec Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Meilleurs ${type} Tours à ${displayCity} - Découvrez les Expériences de Voyage sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Meilleurs ${type} Tours à ${displayCity} - Découvrez les Expériences de Voyage sur Rents.ma`,
      description: `Découvrez les meilleurs ${type} tours à ${displayCity} sur Rents.ma. Réservez et explorez des circuits de confiance offrant des expériences de voyage exceptionnelles.`,
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/fr/tours/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/tours/${city}/${type}`,
        ar: `https://rents.ma/ar/tours/${city}/${type}`,
        fr: `https://rents.ma/fr/tours/${city}/${type}`,
      },
    },
  };
}

export default async function ToursPageType  ({ params })  {
  const { city, type } = params;
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  const seoTitle = `Meilleurs ${type} Tours à ${displayCity} - Découvrez les Expériences de Voyage sur Rents.ma`;
  const seoDescription = `Découvrez les meilleurs ${type} tours à ${displayCity} sur Rents.ma. Explorez des circuits de confiance offrant des expériences de voyage exceptionnelles.`;




  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Accueil",
        "item": "https://rents.ma/fr"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "tours",
        "item": `https://rents.ma/fr/tours`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/fr/tours/${city}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/fr/tours/${city}/${type}`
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
            {/* Page-Specific Structured Data */}
            <Script
              type="application/ld+json"
              id="tours-type-page-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: `Meilleurs ${type} Tours à ${displayCity} | Rents.ma`,
                  url: `https://rents.ma/fr/tours/${city}/${type}`,
                  description: `Découvrez les meilleurs ${type} tours à ${displayCity}. Profitez d'une expérience de voyage exceptionnelle avec Rents.ma.`,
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




            {/* Render Type-Specific Content */}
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

