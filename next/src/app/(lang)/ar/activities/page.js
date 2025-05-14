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
    name: `أنشطة في ${city.name}`,
    url: `https://rents.ma/ar/activities/${city.url}`,
}));

export const metadata = {
  title: 'أفضل الأنشطة في المغرب - تجربة ترفيهية مميزة على Rents.ma',
  description:
    'اكتشف أفضل الأنشطة في المغرب على Rents.ma. استمتع بتجربة ترفيهية فريدة من نوعها مع أنشطة موثوقة تقدم فعاليات متنوعة.',
  keywords: 'أنشطة في المغرب، أفضل الأنشطة في المغرب، أنشطة موثوقة، تجربة ترفيهية مميزة، أنشطة على Rents.ma',
  openGraph: {
    type: 'website',
    locale: 'ar_MA',
    url: 'https://rents.ma/ar/activities',
    title: 'أفضل الأنشطة في المغرب - تجربة ترفيهية مميزة على Rents.ma',
    description:
      'اكتشف أفضل الأنشطة في المغرب. استمتع بتجربة ترفيهية فريدة مع أنشطة موثوقة تقدم فعاليات متنوعة.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'أفضل الأنشطة في المغرب - تجربة ترفيهية مميزة على Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'أفضل الأنشطة في المغرب - تجربة ترفيهية مميزة على Rents.ma',
    description:
      'اكتشف أفضل الأنشطة في المغرب. استمتع بتجربة ترفيهية فريدة مع أنشطة موثوقة تقدم فعاليات متنوعة.',
    image: '/favicon/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/ar/activities',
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
        "item": "https://rents.ma/ar"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "activities",
        "item": `https://rents.ma/ar/activities`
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
                  name: 'أفضل الأنشطة في المغرب | Rents.ma',
                  url: 'https://rents.ma/ar/activities',
                  description:
                    'اكتشف أفضل الأنشطة في المغرب. استمتع بتجربة ترفيهية فريدة مع أنشطة موثوقة تقدم فعاليات متنوعة.',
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
