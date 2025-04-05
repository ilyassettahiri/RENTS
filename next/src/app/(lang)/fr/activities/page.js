import MainLayout from 'src/layouts/main';

import axios from 'axios';

import { cookies } from 'next/headers';


import ActivitiesView from 'src/sections/activities-list/activities-list-view';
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
    name: `Activités à ${city.name}`,
    url: `https://rents.ma/fr/activities/${city.url}`,
}));

export const metadata = {
  title: 'Activités au Maroc - Expériences Inoubliables sur RENTS.ma',
  description:
    'Découvrez les meilleures activités au Maroc sur RENTS.ma. Explorez une sélection variée d’expériences uniques et réservez votre prochaine aventure avec des prestataires de confiance.',
  keywords: 'Activités au Maroc, Meilleures activités au Maroc, Expériences au Maroc, Aventures au Maroc, Prestataires de confiance',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr/activities',
    title: 'Activités au Maroc - Expériences Inoubliables sur RENTS.ma',
    description:
      'Explorez les meilleures activités au Maroc. Découvrez des expériences uniques et réservez votre prochaine aventure avec des prestataires de confiance sur RENTS.ma.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Activités au Maroc - Expériences Inoubliables sur RENTS.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Activités au Maroc - Expériences Inoubliables sur RENTS.ma',
    description:
      'Découvrez les meilleures activités au Maroc sur RENTS.ma. Explorez une variété d’expériences uniques pour vivre des aventures inoubliables.',
    image: '/favicon/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/fr/activities',
    languages: {
      en: 'https://rents.ma/en/activities',
      ar: 'https://rents.ma/ar/activities',
      fr: 'https://rents.ma/fr/activities',
    },
  },
};

export default async function ActivitiesPage() {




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
        "name": "Activités",
        "item": `https://rents.ma/fr/activities`
      },
    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/activitie/search?page=1`;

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
              id="activities-page-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: 'Activités au Maroc | RENTS.ma',
                  url: 'https://rents.ma/fr/activities',
                  description:
                    'Découvrez les meilleures activités au Maroc sur RENTS.ma. Explorez une sélection d’expériences uniques et réservez votre prochaine aventure avec des prestataires de confiance.',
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
            <ActivitiesView listingData={listingData}/>
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <ActivitiesView  listingData={null} />;
  }

}
