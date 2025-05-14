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
    name: `Activities in ${city.name}`,
    url: `https://rents.ma/en/activities/${city.url}`,
}));

export const metadata = {
  title: 'Best Activities in Morocco - Trusted Experiences on Rents.ma',
  description:
    'Discover the best activities in Morocco on Rents.ma. From cultural tours to adventure excursions, explore top destinations and book your next experience with trusted listings.',
  keywords: 'Best activities in Morocco, Moroccan experiences, Cultural tours Morocco, Adventure activities Morocco, Trusted activities on Rents.ma',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/en/activities',
    title: 'Best Activities in Morocco - Trusted Experiences on Rents.ma',
    description:
    'Explore the finest activities in Morocco. Discover top-rated experiences and book your next adventure with trusted listings.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Best Activities in Morocco - Trusted Experiences on Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Activities in Morocco - Trusted Experiences on Rents.ma',
    description:
      'Discover top-rated activities across Morocco. Find local favorites and unique experiences for your next adventure.',
    image: '/favicon/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/en/activities',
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
        "name": "home",
        "item": "https://rents.ma/en"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "activities",
        "item": `https://rents.ma/en/activities`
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
                name: 'Best Activities in Morocco | Rents.ma',
                url: 'https://rents.ma/en/activities',
                description:
                'Explore the finest activities in Morocco. Discover top-rated experiences and book your next adventure with trusted listings.',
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
          <ActivitiesView listingData={listingData}/>
        </MainLayout>
      );




        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ActivitiesView  listingData={null} />;
    }


}
