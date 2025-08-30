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
    url: `https://rents.ma/en/excursions/${city.url}`,
}));


export const metadata = {
  title: 'Excursions in Morocco - Trusted Providers on Rents.ma',
  description:
    'Discover a wide range of professional services across Morocco on Rents.ma. From home maintenance to personal care, connect with reliable providers to meet your needs nationwide.',
  keywords: 'Professional services in Morocco, Home maintenance services, Personal care services, Trusted service providers in Morocco, Services on Rents.ma',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/en/excursions',
    title: 'Services in Morocco - Trusted Providers on Rents.ma',
    description:
      'Explore reliable professional services in Morocco. Connect with trusted providers for home maintenance, personal care, and more.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png', // Replace with a services-specific or generic image
        width: 1200,
        height: 630,
        alt: 'Services in Morocco - Trusted Providers on Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Services in Morocco - Trusted Providers on Rents.ma',
    description:
      'Discover professional services across Morocco. Connect with reliable providers for home maintenance, personal care, and more.',
    image: '/favicon/android-chrome-512x512.png', // Replace with a services-specific or generic image
  },
  alternates: {
    canonical: 'https://rents.ma/en/excursions',
    languages: {
      en: 'https://rents.ma/en/excursions',
      ar: 'https://rents.ma/ar/excursions',
      fr: 'https://rents.ma/fr/excursions',
    },
  },
};


export default async function ExcursionsPage() {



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
        "name": "excursions",
        "item": `https://rents.ma/en/excursions`
      },

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/excurtion/search?page=1`;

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
                name: 'excursions in Morocco | Rents.ma',
                url: 'https://rents.ma/en/excursions',
                description:
                  'Explore trusted professional services in Morocco. Connect with providers for home maintenance, personal care, and more.',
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
          <ExcursionsView listingData={listingData} />
        </MainLayout>
      );



        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ExcursionsView  listingData={null} />;
  }



}
