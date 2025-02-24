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
    url: `https://rents.ma/en/restaurants/${city.url}`,
}));

export const metadata = {
  title: 'Best Restaurants in Morocco - Trusted Dining on RENTS.ma',
  description:
    'Discover the best restaurants in Morocco on RENTS.ma. From fine dining to local favorites, explore top culinary destinations and book your next meal with trusted listings.',
  keywords: 'Best restaurants in Morocco, Moroccan cuisine, Fine dining Morocco, Local restaurants in Morocco, Trusted restaurants on RENTS.ma',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/en/restaurants',
    title: 'Best Restaurants in Morocco - Trusted Dining on RENTS.ma',
    description:
      'Explore the finest restaurants in Morocco. Find and book trusted dining experiences, from traditional Moroccan dishes to modern cuisine.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Best Restaurants in Morocco - Trusted Dining on RENTS.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Restaurants in Morocco - Trusted Dining on RENTS.ma',
    description:
      'Discover top-rated restaurants across Morocco. Find local favorites and international cuisines for your next meal.',
    image: '/favicon/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/en/restaurants',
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
        "name": "Home",
        "item": "https://rents.ma/en"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "restaurants",
        "item": `https://rents.ma/en/restaurants`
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
                name: 'Best Restaurants in Morocco | RENTS.ma',
                url: 'https://rents.ma/en/restaurants',
                description:
                  'Explore the best restaurants in Morocco. Discover top-rated dining experiences and book your next meal with trusted listings.',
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
          <RestaurantsView listingData={listingData}/>
        </MainLayout>
      );




        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <RestaurantsView  listingData={null} />;
    }


}
