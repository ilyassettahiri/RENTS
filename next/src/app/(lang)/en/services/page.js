import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ServicesView from 'src/sections/services-list/services-list-view';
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
    name: `Services in ${city.name}`,
    url: `https://rents.ma/en/services/${city.url}`,
}));


export const metadata = {
  title: 'Services in Morocco - Trusted Providers on RENTS.ma',
  description:
    'Discover a wide range of professional services across Morocco on RENTS.ma. From home maintenance to personal care, connect with reliable providers to meet your needs nationwide.',
  keywords: 'Professional services in Morocco, Home maintenance services, Personal care services, Trusted service providers in Morocco, Services on RENTS.ma',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/en/services',
    title: 'Services in Morocco - Trusted Providers on RENTS.ma',
    description:
      'Explore reliable professional services in Morocco. Connect with trusted providers for home maintenance, personal care, and more.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png', // Replace with a services-specific or generic image
        width: 1200,
        height: 630,
        alt: 'Services in Morocco - Trusted Providers on RENTS.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Services in Morocco - Trusted Providers on RENTS.ma',
    description:
      'Discover professional services across Morocco. Connect with reliable providers for home maintenance, personal care, and more.',
    image: '/favicon/android-chrome-512x512.png', // Replace with a services-specific or generic image
  },
  alternates: {
    canonical: 'https://rents.ma/en/services',
    languages: {
      en: 'https://rents.ma/en/services',
      ar: 'https://rents.ma/ar/services',
      fr: 'https://rents.ma/fr/services',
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
        "name": "Home",
        "item": "https://rents.ma/en"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "services",
        "item": `https://rents.ma/en/services`
      },

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/service/search?page=1`;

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
                name: 'Services in Morocco | RENTS.ma',
                url: 'https://rents.ma/en/services',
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
          <ServicesView listingData={listingData} />
        </MainLayout>
      );



        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ServicesView  listingData={null} />;
  }



}
