import MainLayout from 'src/layouts/main';

import axios from 'axios';

import { cookies } from 'next/headers';


import JobsListViewType from 'src/sections/jobs-list/jobs-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------


export async function generateMetadata({ params }) {
  const { city, type } = params;
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

  return {
    title: `Emplois ${type} à ${displayCity} - Opportunités sur Rents.ma`,
    description: `Découvrez les meilleures offres d’emploi ${type} à ${displayCity} sur Rents.ma. Trouvez des postes adaptés à vos compétences et connectez-vous avec des employeurs de confiance à ${displayCity} pour faire progresser votre carrière.`,
    keywords: `Emplois ${type} à ${displayCity}, Offres d’emploi ${type} ${displayCity}, Carrières dans ${type} à ${displayCity}, Opportunités d’emploi ${type} à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/jobs/${city}/${type}`,
      title: `Emplois ${type} à ${displayCity} - Opportunités sur Rents.ma`,
      description: `Explorez les meilleures opportunités d’emploi ${type} à ${displayCity} sur Rents.ma. Trouvez des postes adaptés à vos compétences et connectez-vous avec des employeurs de confiance.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique ou générique
          width: 1200,
          height: 630,
          alt: `Emplois ${type} à ${displayCity} - Opportunités sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Emplois ${type} à ${displayCity} - Opportunités sur Rents.ma`,
      description: `Découvrez les meilleures opportunités d’emploi ${type} à ${displayCity}. Trouvez des postes adaptés à vos compétences et connectez-vous avec des employeurs de confiance.`,
      image: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique ou générique
    },
    alternates: {
      canonical: `https://rents.ma/fr/jobs/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/jobs/${city}/${type}`,
        ar: `https://rents.ma/ar/jobs/${city}/${type}`,
        fr: `https://rents.ma/fr/jobs/${city}/${type}`,
      },
    },
  };
}

export default async function JobsPageType  ({ params })  {
  const { city, type } = params;
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

  const seoTitle = `Trouvez les meilleures offres d'emploi de ${type} à ${displayCity} - Avancez dans votre carrière avec Rents.ma`;

  const seoDescription = `Vous cherchez des opportunités d'emploi en tant que ${type} à ${displayCity} ?
  Explorez les dernières offres d'emploi adaptées à vos compétences sur Rents.ma, la principale plateforme de recrutement au Maroc.
  Connectez-vous avec des employeurs de confiance et découvrez des postes ${type} à temps plein, partiel et freelance à ${displayCity}.
  Que vous souhaitiez évoluer dans votre carrière ou démarrer un nouveau défi, Rents.ma vous offre un accès direct aux meilleures annonces.
  Postulez directement ou contactez les recruteurs via le chat sécurisé pour plus d'informations.`;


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
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/fr/jobs/${city}/${type}`
      },

    ]
  };




  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchjob/${city}/${type}?page=1`;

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
            id="jobs-type-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `Emplois ${type} à ${displayCity} - Rents.ma`,
                url: `https://rents.ma/fr/jobs/${city}/${type}`,
                description: `Découvrez les meilleures offres d’emploi ${type} à ${displayCity}. Trouvez des postes adaptés à vos compétences et connectez-vous avec des employeurs de confiance.`,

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



          {/* Render Type-Specific Jobs Content */}
          <JobsListViewType listingData={listingData} params={params}   />
        </MainLayout>
      );



        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <JobsListViewType params={params} listingData={null} />;
  }

};


JobsPageType.propTypes = {
  params: PropTypes.shape({

    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

