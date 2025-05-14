import MainLayout from 'src/layouts/main';

import axios from 'axios';

import { cookies } from 'next/headers';


import RestaurantsView from 'src/sections/restaurants-list/restaurants-list-view';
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
    name: `Restaurants in ${city.name}`,
    url: `https://rents.ma/fr/restaurants/${city.url}`,
}));

export const metadata = {
  title: 'Restaurants au Maroc - Meilleurs Établissements sur Rents.ma',
  description:
    'Découvrez les meilleurs restaurants au Maroc sur Rents.ma. Explorez une sélection variée de restaurants de confiance offrant des expériences culinaires exceptionnelles.',
  keywords: 'Restaurants au Maroc, Meilleurs restaurants au Maroc, Restaurants de confiance au Maroc, Cuisine marocaine, Établissements culinaires Maroc',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr/restaurants',
    title: 'Restaurants au Maroc - Meilleurs Établissements sur Rents.ma',
    description:
      'Explorez des restaurants fiables au Maroc. Connectez-vous avec des établissements de confiance pour découvrir la cuisine marocaine et internationale.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Restaurants au Maroc - Meilleurs Établissements sur Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Restaurants au Maroc - Meilleurs Établissements sur Rents.ma',
    description:
      'Découvrez les meilleurs restaurants au Maroc sur Rents.ma. Explorez une variété d établissements de confiance pour une expérience culinaire exceptionnelle.',
    image: '/favicon/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/fr/restaurants',
    languages: {
      en: 'https://rents.ma/en/restaurants',
      ar: 'https://rents.ma/ar/restaurants',
      fr: 'https://rents.ma/fr/restaurants',
    },
  },
};

export default async function RestaurantsPage() {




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
        "name": "restaurants",
        "item": `https://rents.ma/fr/restaurants`
      },
    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/restaurant/search?page=1`;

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
              id="restaurants-page-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: 'Restaurants au Maroc | Rents.ma',
                  url: 'https://rents.ma/fr/restaurants',
                  description:
                    'Découvrez les meilleurs restaurants au Maroc sur Rents.ma. Explorez des établissements de confiance offrant des expériences culinaires exceptionnelles.',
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
            <RestaurantsView listingData={listingData}/>
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <RestaurantsView  listingData={null} />;
  }

}
