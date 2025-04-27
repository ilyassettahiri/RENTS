import MainLayout from 'src/layouts/main';

import axios from 'axios';

import { cookies } from 'next/headers';


import ToursView from 'src/sections/tours-list/tours-list-view';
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
    name: `Tours in ${city.name}`,
    url: `https://rents.ma/fr/tours/${city.url}`,
}));

export const metadata = {
  title: 'Tours au Maroc - Meilleures Excursions sur Rents.ma',
  description:
    'Découvrez les meilleures excursions et circuits au Maroc sur Rents.ma. Explorez une sélection variée de tours de confiance offrant des expériences de voyage exceptionnelles.',
  keywords: 'Tours au Maroc, Meilleures excursions au Maroc, Circuits de confiance au Maroc, Excursions marocaines, Tours de voyage Maroc',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr/tours',
    title: 'Tours au Maroc - Meilleures Excursions sur Rents.ma',
    description:
      'Explorez des circuits fiables au Maroc. Connectez-vous avec des tours de confiance pour découvrir les richesses culturelles et naturelles du pays.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Tours au Maroc - Meilleures Excursions sur Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tours au Maroc - Meilleures Excursions sur Rents.ma',
    description:
      'Découvrez les meilleures excursions au Maroc sur Rents.ma. Explorez une variété de tours de confiance pour une expérience de voyage exceptionnelle.',
    image: '/favicon/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/fr/tours',
    languages: {
      en: 'https://rents.ma/en/tours',
      ar: 'https://rents.ma/ar/tours',
      fr: 'https://rents.ma/fr/tours',
    },
  },
};


export default async function ToursPage() {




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
    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/tour/search?page=1`;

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
              id="tours-page-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: 'Tours au Maroc | Rents.ma',
                  url: 'https://rents.ma/fr/tours',
                  description:

                  'Découvrez les meilleurs tours au Maroc sur Rents.ma. Explorez des circuits de confiance offrant des expériences de voyage exceptionnelles.',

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


            {/* Render Restaurants Content */}
            <ToursView listingData={listingData}/>
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <ToursView  listingData={null} />;
  }

}
