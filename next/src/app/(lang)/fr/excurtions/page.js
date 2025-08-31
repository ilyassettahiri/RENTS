import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ExcursionsView from 'src/sections/excursions-list/excursions-list-view';
import Script from 'next/script';

// ----------------------------------------------------------------------

const topCitiesInMorocco = [
  { name: 'Casablanca', url: 'casablanca' },
  { name: 'Rabat', url: 'rabat' },
  { name: 'Marrakech', url: 'marrakech' },
  { name: 'Tangier', url: 'tangier' },
  { name: 'Fes', url: 'fes' },
  { name: 'Agadir', url: 'agadir' },
  { name: 'Oujda', url: 'oujda' },
  { name: 'Meknes', url: 'meknes' },
  { name: 'Tetouan', url: 'tetouan' },
  { name: 'Kenitra', url: 'kenitra' },
];

const generateCityJobsListItems = (cities) =>
  cities.map((city, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `Excursions in ${city.name}`,
    url: `https://rents.ma/fr/excursions/${city.url}`,
}));


export const metadata = {
  title: 'Services au Maroc - Prestataires de Confiance sur Rents.ma',
  description:
    'Découvrez une large gamme de services professionnels au Maroc sur Rents.ma. De l’entretien de la maison aux soins personnels, connectez-vous avec des prestataires fiables pour répondre à vos besoins.',
  keywords: 'Services professionnels au Maroc, Services d’entretien de maison, Services de soins personnels, Prestataires de confiance au Maroc, Services sur Rents.ma',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr/excursions',
    title: 'Services au Maroc - Prestataires de Confiance sur Rents.ma',
    description:
      'Explorez des services professionnels fiables au Maroc. Connectez-vous avec des prestataires de confiance pour l’entretien de la maison, les soins personnels, et plus encore.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique ou générique pour les services
        width: 1200,
        height: 630,
        alt: 'Services au Maroc - Prestataires de Confiance sur Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Services au Maroc - Prestataires de Confiance sur Rents.ma',
    description:
      'Découvrez des services professionnels au Maroc. Connectez-vous avec des prestataires fiables pour l’entretien de la maison, les soins personnels, et plus encore.',
    image: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique ou générique pour les services
  },
  alternates: {
    canonical: 'https://rents.ma/fr/excursions',
    languages: {
      en: 'https://rents.ma/en/excursions',
      ar: 'https://rents.ma/ar/excursions',
      fr: 'https://rents.ma/fr/excursions',
    },
  },
};

export default async function ServicesPage() {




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

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/excursion/search?page=1`;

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
              id="services-page-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: 'Services au Maroc | Rents.ma',
                  url: 'https://rents.ma/fr/excursions',
                  description:
                    'Découvrez des services professionnels fiables au Maroc. Connectez-vous avec des prestataires pour l’entretien de la maison, les soins personnels, et plus encore.',
                  mainEntity: {
                    "@type": "ItemList",
                    itemListElement: generateCityJobsListItems(topCitiesInMorocco),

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




            {/* Render Services Content */}
            <ExcursionsView listingData={listingData}/>
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <ExcursionsView  listingData={null} />;
  }



}
