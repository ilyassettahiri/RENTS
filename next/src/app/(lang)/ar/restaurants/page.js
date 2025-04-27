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
    name: `مطاعم في ${city.name}`,
    url: `https://rents.ma/ar/restaurants/${city.url}`,
}));

export const metadata = {
  title: 'أفضل المطاعم في المغرب - تجربة طعام مميزة على Rents.ma',
  description:
    'اكتشف أفضل المطاعم في المغرب على Rents.ma. استمتع بتجربة طعام فريدة من نوعها مع مطاعم موثوقة تقدم أطباقاً متنوعة ولذيذة.',
  keywords: 'مطاعم في المغرب، أفضل المطاعم في المغرب، مطاعم موثوقة، تجربة طعام مميزة، مطاعم على Rents.ma',
  openGraph: {
    type: 'website',
    locale: 'ar_MA',
    url: 'https://rents.ma/ar/restaurants',
    title: 'أفضل المطاعم في المغرب - تجربة طعام مميزة على Rents.ma',
    description:
      'اكتشف أفضل المطاعم في المغرب. استمتع بتجربة طعام فريدة مع مطاعم موثوقة تقدم أطباق متنوعة.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'أفضل المطاعم في المغرب - تجربة طعام مميزة على Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'أفضل المطاعم في المغرب - تجربة طعام مميزة على Rents.ma',
    description:
      'اكتشف أفضل المطاعم في المغرب. استمتع بتجربة طعام فريدة مع مطاعم موثوقة تقدم أطباق متنوعة.',
    image: '/favicon/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/ar/restaurants',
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
        "item": "https://rents.ma/ar"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "restaurants",
        "item": `https://rents.ma/ar/restaurants`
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
              id="services-page-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: 'أفضل المطاعم في المغرب | Rents.ma',
                  url: 'https://rents.ma/ar/restaurants',
                  description:
                    'اكتشف أفضل المطاعم في المغرب. استمتع بتجربة طعام فريدة مع مطاعم موثوقة تقدم أطباق متنوعة.',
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
