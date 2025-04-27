import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import RestaurantsListViewType from 'src/sections/restaurants-list/restaurants-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  return {
    title: `Meilleurs Restaurants ${type} à ${displayCity} - Découvrez la Gastronomie sur Rents.ma`,
    description: `Découvrez les meilleurs restaurants ${type} à ${displayCity} sur Rents.ma. Profitez d'une expérience culinaire unique avec des établissements de confiance.`,
    keywords: `Restaurants ${type} à ${displayCity}, Cuisine ${type} à ${displayCity}, Meilleurs restaurants au Maroc, Cuisine locale ${type} à ${displayCity}, Établissements culinaires ${type} à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/restaurants/${city}/${type}`,
      title: `Meilleurs Restaurants ${type} à ${displayCity} - Découvrez la Gastronomie sur Rents.ma`,
      description: `Découvrez les meilleurs restaurants ${type} à ${displayCity}. Réservez et explorez des expériences culinaires exceptionnelles avec Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Meilleurs Restaurants ${type} à ${displayCity} - Découvrez la Gastronomie sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Meilleurs Restaurants ${type} à ${displayCity} - Découvrez la Gastronomie sur Rents.ma`,
      description: `Découvrez les meilleurs restaurants ${type} à ${displayCity} sur Rents.ma. Réservez et explorez des établissements gastronomiques de confiance.`,
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/fr/restaurants/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/restaurants/${city}/${type}`,
        ar: `https://rents.ma/ar/restaurants/${city}/${type}`,
        fr: `https://rents.ma/fr/restaurants/${city}/${type}`,
      },
    },
  };
}

export default async function RestaurantsPageType  ({ params })  {
  const { city, type } = params;
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  const seoTitle = `Meilleurs Restaurants ${type} à ${displayCity} - Découvrez la Gastronomie sur Rents.ma`;

  const seoDescription = `Découvrez les meilleurs restaurants ${type} à ${displayCity} sur Rents.ma. Explorez des établissements de confiance offrant des expériences culinaires exceptionnelles.`;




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
        "name": "restaurants",
        "item": `https://rents.ma/fr/restaurants`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/fr/restaurants/${city}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/fr/restaurants/${city}/${type}`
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
            {/* Page-Specific Structured Data */}
            <Script
              type="application/ld+json"
              id="restaurants-type-page-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: `Meilleurs Restaurants ${type} à ${displayCity} | Rents.ma`,
                  url: `https://rents.ma/fr/restaurants/${city}/${type}`,
                  description: `Découvrez les meilleurs restaurants ${type} à ${displayCity}. Profitez d'une expérience culinaire exceptionnelle avec Rents.ma.`,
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

