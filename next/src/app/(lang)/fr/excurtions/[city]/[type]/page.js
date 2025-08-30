import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ExcursionsListViewType from 'src/sections/excursions-list/excursions-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'morocco' ? 'tout le maroc' : city;


  return {
    title: `Engagez des Services Professionnels ${type} à ${displayCity} - Prestations Fiables sur Rents.ma`,
    description: `Besoin de services ${type} fiables à ${displayCity} ? Rents.ma vous met en relation avec des professionnels de confiance prêts à répondre à vos besoins.`,
    keywords: `Services professionnels ${type} à ${displayCity}, Prestations ${type} à ${displayCity}, Fournisseurs ${type} fiables ${displayCity}, Engagez ${type} à ${displayCity}, ${type} sur Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/excursions/${city}/${type}`,
      title: `Engagez des Services Professionnels ${type} à ${displayCity} - Prestations Fiables sur Rents.ma`,
      description: `Découvrez des services ${type} fiables à ${displayCity} sur Rents.ma. Connectez-vous avec des professionnels qualifiés pour répondre à vos besoins.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique ou générique
          width: 1200,
          height: 630,
          alt: `Engagez des Services Professionnels ${type} à ${displayCity} - Prestations Fiables sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Engagez des Services Professionnels ${type} à ${displayCity} - Prestations Fiables sur Rents.ma`,
      description: `Découvrez des services ${type} fiables à ${displayCity} sur Rents.ma. Connectez-vous avec des professionnels qualifiés pour répondre à vos besoins.`,
      image: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique ou générique
    },
    alternates: {
      canonical: `https://rents.ma/fr/excursions/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/excursions/${city}/${type}`,
        ar: `https://rents.ma/ar/excursions/${city}/${type}`,
        fr: `https://rents.ma/fr/excursions/${city}/${type}`,
      },
    },
  };
}



export default async function ExcursionsPageType  ({ params }) {
  const { city, type } = params;
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

  const seoTitle = `Engagez des services professionnels de ${type} à ${displayCity} - Experts de confiance sur Rents.ma`;

  const seoDescription = `Vous recherchez des services de ${type} fiables à ${displayCity} ?
  Rents.ma vous connecte avec des professionnels de confiance spécialisés dans ${type} pour répondre à vos besoins.
  Que vous ayez besoin de services de maintenance, de planification d'événements, d'assistance technique ou d'autres services spécialisés,
  trouvez les meilleurs prestataires à ${displayCity}. Explorez des experts vérifiés, comparez les services et réservez facilement via Rents.ma.
  Contactez directement les prestataires par téléphone ou utilisez la fonction de chat sécurisé pour une réservation sans tracas.`;



  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "accueil",
        "item": "https://rents.ma/fr"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "excursions",
        "item": `https://rents.ma/fr/excursions`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/fr/excursions/${city}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/fr/excursions/${city}/${type}`
      },

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchexcurtion/${city}/${type}?page=1`;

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
            id="services-type-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `Services Professionnels ${type} à ${displayCity} | Rents.ma`,
                url: `https://rents.ma/fr/excursions/${city}/${type}`,
                description: `Trouvez des services ${type} fiables à ${displayCity} sur Rents.ma. Connectez-vous avec des professionnels qualifiés pour répondre à vos besoins.`,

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
          <ExcursionsListViewType listingData={listingData} params={params}   />
        </MainLayout>
      );



        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ExcursionsListViewType params={params} listingData={null} />;
  }

};


ExcursionsPageType.propTypes = {
  params: PropTypes.shape({
    // Add the necessary params validation
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

