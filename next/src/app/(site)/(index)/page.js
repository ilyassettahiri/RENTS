import MainLayout from 'src/layouts/main';

import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import HomeView from 'src/sections/home/home-view';

// ----------------------------------------------------------------------



export const metadata = {
  title: 'Rent Anything in Morocco: Cars, Bikes & More | Rentals in Morocco ',
  description: 'Browse Morocco’s top rental options on Rents.ma. Rent cars, homes, bikes, and more from a reliable platform that makes renting easy',
  robots: 'index,follow',


  keywords: 'Rentals in Morocco, Car rentals, Property rentals, Bike rentals, Equipment rentals, Marrakech rentals, Casablanca rentals',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/',
    title: 'Rent Anything in Morocco: Cars, Bikes & More | Rentals in Morocco',
    description: 'Find trusted rental options for cars, bikes, properties, and equipment in Morocco.',
    images: [
      {
        url: '/android-chrome-512x512.png', // Provide a high-quality image for Open Graph
        width: 512,
        height: 512,
        alt: 'RENTS.ma – Rent Anything in Morocco: Cars, Homes & More',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rent Anything in Morocco: Cars, Bikes & More | Rentals in Morocco',
    description: 'Discover Rents.ma, your one-stop destination for trusted rental services in Morocco.',
    image: '/android-chrome-512x512.png', // Use a Twitter-specific image
  },

   alternates: {
    canonical: '/',
    languages: {
      en: '/en',

      fr: '/fr/',
    },
  },


};




export default async function HomePage() {








  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const homeEndpoint = `${API_URL}/home`;

  const authToken = cookies().get('authToken')?.value;

  try {
    // Fetch data server-side with Axios
    const response = await axios.get(homeEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    // Extract and pass data to PrivacyView
    const homeData = response.data;




    return (
      <MainLayout headerOnDark>



        <Script
          type="application/ld+json"
          id="homepage-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: "Home - Rents.ma",
              url: "https://rents.ma/",
              description:
                "Discover Morocco’s leading marketplace for rentals. Find cars, bikes, properties, and equipment for rent in cities like Marrakech and Casablanca.",
            }),
          }}
        />





      {/* 3) WebSite + Sitelinks SearchBox JSON-LD */}
      <Script
        type="application/ld+json"
        id="homepage-website-ld"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'RENTS.ma',
            url: 'https://rents.ma/',
            potentialAction: {
              '@type': 'SearchAction',
              target: 'https://rents.ma/en/search?query={search_term_string}',
              'query-input': 'required name=search_term_string',
            },
          }),
        }}
      />

      {/* 4) BreadcrumbList JSON-LD */}
      <Script
        type="application/ld+json"
        id="homepage-breadcrumb-ld"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://rents.ma/',
              },
            ],
          }),
        }}
      />





        <HomeView homeData={homeData} />
      </MainLayout>
    );



  } catch (error) {


    return (
      <HomeView
        homeData={{
          hero: {
            title: 'Discover the Best Rentals in Morocco',
            description: 'Explore cars, bikes, properties, and equipment for rent in Marrakech, Casablanca, and beyond.',
          },
          categories: [
            { name: 'Cars', description: 'Find the best car rentals in Morocco' },
            { name: 'Properties', description: 'Explore rental properties across Morocco' },
            { name: 'Bikes', description: 'Rent bikes for city tours and adventures' },
          ],
        }}
      />
    );




  }




}
