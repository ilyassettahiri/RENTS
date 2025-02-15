

import axios from 'axios';

import { cookies } from 'next/headers';


import JobsListViewCity from 'src/sections/jobs-list/jobs-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = city === 'all-cities' ? 'Tout le Maroc' : city;

  return {
    title: `Emplois à ${displayCity} - Trouvez des Opportunités sur RENTS.ma`,
    description: `Explorez les dernières opportunités d’emploi à ${displayCity} sur RENTS.ma. Découvrez des postes dans divers secteurs et connectez-vous avec les meilleurs employeurs à ${displayCity}. Commencez votre recherche d’emploi dès aujourd’hui!`,
    keywords: `Emplois à ${displayCity}, Opportunités d’emploi à ${displayCity}, Carrières à ${displayCity}, Offres d’emploi ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/jobs/${city}`,
      title: `Emplois à ${displayCity} - Trouvez des Opportunités sur RENTS.ma`,
      description: `Découvrez les meilleures opportunités d’emploi à ${displayCity}. Explorez divers secteurs et connectez-vous avec des employeurs de confiance sur RENTS.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique aux emplois ou générique
          width: 1200,
          height: 630,
          alt: `Emplois à ${displayCity} - Trouvez des Opportunités sur RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Emplois à ${displayCity} - Trouvez des Opportunités sur RENTS.ma`,
      description: `Explorez des opportunités d’emploi à ${displayCity}. Découvrez des postes dans divers secteurs et connectez-vous avec les meilleurs employeurs.`,
      image: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique aux emplois ou générique
    },
    alternates: {
      canonical: `https://rents.ma/fr/jobs/${city}`,
      languages: {
        en: `https://rents.ma/en/jobs/${city}`,
        ar: `https://rents.ma/ar/jobs/${city}`,
        fr: `https://rents.ma/fr/jobs/${city}`,
      },
    },
  };
}


export default async function JobsPageCity  ({ params })  {
  const { city } = params;
  const displayCity = city === 'all-cities' ? 'Tout le Maroc' : city;

  const seoTitle = `Découvrez les offres d'emploi à ${displayCity} - Trouvez votre prochaine carrière sur RENTS.ma`;

  const seoDescription = `Vous recherchez les meilleures opportunités d'emploi à ${displayCity} ?
  Explorez un large éventail d'options d'emploi sur RENTS.ma, y compris des postes à temps plein, à temps partiel et des missions freelance.
  Trouvez des opportunités de carrière dans la technologie, l'hôtellerie, l'éducation et bien d'autres secteurs.
  Connectez-vous avec des employeurs de confiance et des recruteurs renommés. Recherchez, comparez les offres et postulez directement sur RENTS.ma
  pour une expérience de recherche d'emploi sécurisée et efficace.`;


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
        "name": "jobs",
        "item": `https://rents.ma/fr/jobs`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/fr/jobs/${city}`
      },

    ]
  };




  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchjob/${city}?page=1`;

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
          <>
            {/* Page-Specific Structured Data */}
            <Script
              type="application/ld+json"
              id="jobs-city-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: `Emplois à ${displayCity} - RENTS.ma`,
                  url: `https://rents.ma/fr/jobs/${city}`,
                  description: `Trouvez des opportunités d’emploi à ${displayCity} dans divers secteurs. Connectez-vous avec les meilleurs employeurs et découvrez votre prochaine carrière.`,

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



            {/* Render City-Specific Jobs Content */}
            <JobsListViewCity listingData={listingData} params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
          </>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <JobsListViewCity params={params} listingData={null} />;
  }

};


JobsPageCity.propTypes = {
  params: PropTypes.shape({

    city: PropTypes.string.isRequired,
  }).isRequired,
};

