import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ActivitiesListViewType from 'src/sections/activities-list/activities-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  return {
    title: `Meilleures Activités ${type} à ${displayCity} - Découvrez les Activités sur Rents.ma`,
    description: `Découvrez les meilleures activités ${type} à ${displayCity} sur Rents.ma. Profitez d'une expérience unique avec des établissements de confiance.`,
    keywords: `Activités ${type} à ${displayCity}, Loisirs ${type} à ${displayCity}, Meilleures activités au Maroc, Activités locales ${type} à ${displayCity}, Établissements de loisirs ${type} à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/activities/${city}/${type}`,
      title: `Meilleures Activités ${type} à ${displayCity} - Découvrez les Activités sur Rents.ma`,
      description: `Découvrez les meilleures activités ${type} à ${displayCity}. Réservez et explorez des expériences exceptionnelles avec Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Meilleures Activités ${type} à ${displayCity} - Découvrez les Activités sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Meilleures Activités ${type} à ${displayCity} - Découvrez les Activités sur Rents.ma`,
      description: `Découvrez les meilleures activités ${type} à ${displayCity} sur Rents.ma. Réservez et explorez des établissements de confiance.`,
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/fr/activities/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/activities/${city}/${type}`,
        ar: `https://rents.ma/ar/activities/${city}/${type}`,
        fr: `https://rents.ma/fr/activities/${city}/${type}`,
      },
    },
  };
}

export default async function ActivitiesPageType  ({ params })  {
  const { city, type } = params;
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  const seoTitle = `Meilleures Activités ${type} à ${displayCity} - Découvrez les Activités sur Rents.ma`;
  const seoDescription = `Découvrez les meilleures activités ${type} à ${displayCity} sur Rents.ma. Explorez des établissements de confiance offrant des expériences exceptionnelles.`;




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
        "name": "activités",
        "item": `https://rents.ma/fr/activities`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/fr/activities/${city}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/fr/activities/${city}/${type}`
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
            {/* Page-Specific Structured Data */}
            <Script
              type="application/ld+json"
              id="activities-type-page-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: `Meilleures Activités ${type} à ${displayCity} | Rents.ma`,
                  url: `https://rents.ma/fr/activities/${city}/${type}`,
                  description: `Découvrez les meilleures activités ${type} à ${displayCity}. Profitez d'une expérience exceptionnelle avec Rents.ma.`,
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

