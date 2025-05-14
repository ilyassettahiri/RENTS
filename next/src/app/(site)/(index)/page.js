import MainLayout from 'src/layouts/main';

import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import HomeView from 'src/sections/home/home-view';

// ----------------------------------------------------------------------

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0,0,0,0)',
  whiteSpace: 'nowrap',
  border: 0,
};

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
        url: '/favicon/android-chrome-512x512.png', // Provide a high-quality image for Open Graph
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
    image: '/favicon/android-chrome-512x512.png', // Use a Twitter-specific image
  },

   alternates: {
    canonical: '/',
    languages: {
      en: '/en',
      ar: '/ar/',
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



           {/* 2) Organization JSON-LD */}
      <Script
        type="application/ld+json"
        id="homepage-organization-ld"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'RENTS.ma',
            url: 'https://rents.ma/',
            logo: 'https://rents.ma/favicon/android-chrome-512x512.png',
            sameAs: [
              'https://www.facebook.com/people/Rentsma/61556972157814/',
              'https://www.instagram.com/rents.ma',
              'https://x.com/rents0ma',
            ],
            contactPoint: [
              {
                '@type': 'ContactPoint',
                telephone: '+212-631‑724613',
                contactType: 'customer service',
                areaServed: 'MA',
                availableLanguage: ['English', 'French', 'Arabic'],
              },
            ],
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

          {/* 5) Hidden H1 for SEO & A11y */}
          <h1 style={visuallyHidden}>
              Rent Anything in Morocco: Cars, Bikes & More
          </h1>


        <h2 style={visuallyHidden}>
          Morocco’s Largest Rental Marketplace Across All Categories and Cities
        </h2>
        <h3 style={visuallyHidden}>
          Car rentals · Scooter rentals · Bike rentals · Property rentals · Equipment rentals · And more
        </h3>
        <h4 style={visuallyHidden}>
          Serving Casablanca, Marrakech, Rabat, Agadir, Tangier, Fes, Dakhla, Essaouira and over 150 Moroccan cities
        </h4>
        <p style={visuallyHidden}>{`
        Rents.ma is Morocco’s largest and most comprehensive rental marketplace, connecting renters and owners across every major city and countless towns—from Casablanca’s bustling avenues to the desert dunes of Merzouga. Whether you need car rentals for a Casablanca business trip, scooter rentals to weave through Marrakech’s medina, or bike rentals for a coastal ride in Agadir, Rents.ma delivers instant access to thousands of listings.

        In our automotive category, you’ll find everything from compact hatchbacks and sedans to SUVs and luxury vehicles. Car rentals are available by the hour, day, week, or month—perfect for tourists, families, or local commuters. Scooter rentals offer nimble, eco-friendly transport for city explorers, while motorcycle rentals range from classic cruisers to powerful touring bikes.

        Property rentals span apartments, villas, riads, and houses in every neighborhood. Book a beachfront villa in Essaouira, a riad in Fez’s old quarter, or a modern apartment in Rabat. Each listing includes high-resolution photos, amenity details, and host profiles.

        Need equipment? Our tool and equipment rentals cover power tools, mechanical tools, electrical tools, pressure washers, generators, ladders, and more. Contractors and DIY enthusiasts can find the exact gear they need for every project.

        For water sports, browse surfboard rentals and jet ski rentals along the Atlantic coast, or secure a boat charter for fishing or leisure in Dakhla’s lagoons. Kayaks, paddleboards, and windsurfing equipment are also widely available.

        Electronics and camera rentals include DSLR cameras, mirrorless setups, drones for aerial photography, laptops, tablets, sound systems, and projectors—ideal for events, content creators, or business presentations.

        Planning a party or corporate event? Our event rentals feature tents, chairs, tables, lighting, sound systems, and décor to suit weddings, conferences, and festivals.

        Stay active with sports and leisure rentals: golf club rentals near championship courses, tennis racket hires at local clubs, and fitness equipment for home workouts.

        We operate in over 150 cities and towns: Casablanca, Marrakech, Rabat, Tangier, Agadir, Fes, Dakhla, Laayoune, Ouarzazate, Chefchaouen, Taroudant, Tetouan, Meknes, El Jadida, Safi, Beni Mellal, Khouribga, Nador, Oujda, Settat, El Kelaa des Sraghna, Berkane, Taza, Inezgane, Sidi Slimane, Berrechid, Oualidia, Asilah, Taroudant and beyond—bringing local rentals to your fingertips.

        Rents.ma ensures trust with verified providers, secure payments, real-time availability calendars, optional insurance packages, and multilingual support in English, French, and Arabic. Read real reviews, compare prices, and book in minutes.

        Join the rental revolution in Morocco—find your perfect car rental, scooter rental, bike rental, property rental, equipment rental, and more on Rents.ma today.
            `}
        </p>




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
