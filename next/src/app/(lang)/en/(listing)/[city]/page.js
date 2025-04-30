
import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';

import HomeViewCity from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

const categories = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'car', label: 'Car' },
  { value: 'motorcycle', label: 'Motorcycle' },
  { value: 'surf', label: 'Surf' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'office', label: 'Office' },
  { value: 'engin', label: 'Engin' },
  { value: 'bicycle', label: 'Bicycle' },
  { value: 'villa', label: 'Villa' },
  { value: 'boat', label: 'Boat' },
  { value: 'airport-taxi', label: 'Airport Taxi' },
  { value: 'riad', label: 'Riad' },
  { value: 'scooter', label: 'Scooter' },
  { value: 'diving', label: 'Diving' },
  { value: 'truck', label: 'Truck' },
  { value: 'caravan', label: 'Caravan' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'drone', label: 'Drone' },
  { value: 'electrical-tool', label: 'Electrical Tool' },
  { value: 'football', label: 'Football' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'golf', label: 'Golf' },
  { value: 'home-appliance', label: 'Home Appliance' },
  { value: 'jewelry', label: 'Jewelry' },
  { value: 'ladder', label: 'Ladder' },
  { value: 'lighting', label: 'Lighting' },
  { value: 'book', label: 'Book' },
  { value: 'shop', label: 'Shop' },
  { value: 'house', label: 'House' },
  { value: 'mechanical-tool', label: 'Mechanical Tool' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'boxing', label: 'Boxing' },
  { value: 'camera', label: 'Camera' },
  { value: 'tent', label: 'Tent' },
  { value: 'land', label: 'Land' },
  { value: 'audio', label: 'Audio' },
  { value: 'tablet', label: 'Tablet' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'sound-system', label: 'Sound System' },
  { value: 'router', label: 'Router' },
  { value: 'charger', label: 'Charger' },
  { value: 'gym', label: 'Gym' },
  { value: 'musical-instrument', label: 'Musical Instrument' },
  { value: 'power-tool', label: 'Power Tool' },
  { value: 'pressure-washer', label: 'Pressure Washer' },
  { value: 'printer', label: 'Printer' },
  { value: 'hunting', label: 'Hunting' },
  { value: 'billiard', label: 'Billiard' }
];



const generateListItems = (categoriess, city) =>
  categoriess.map((categoryy, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `${categoryy.label} rentals in ${city}`, // Adjust this text for each specific language script
    url: `https://rents.ma/en/${city}/${categoryy.value}-rentals`, // Locale removed
}));

export async function generateMetadata({ params }) {
  const { city } = params;

  return {
    title: `Explore Rentals in ${city} - Cars, Equipment, and More | Rents.ma`,
    description: `Discover the best rental options in ${city} with Rents.ma. Rent vehicles, tools, electronics, and more from trusted providers.`,
    keywords: `Rentals in ${city}, Car rentals in ${city}, Equipment rentals in ${city}, Tools for rent in ${city}, Electronics rentals in ${city}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}`,
      title: `Explore Rentals in ${city} - Cars, Equipment, and More | Rents.ma`,
      description: `Discover the best rental options in ${city} with Rents.ma. Rent vehicles, tools, electronics, and more from trusted providers.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
          width: 1200,
          height: 630,
          alt: `Explore Rentals in ${city} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Explore Rentals in ${city} - Cars, Equipment, and More | Rents.ma`,
      description: `Discover the best rental options in ${city} with Rents.ma. Rent vehicles, tools, electronics, and more from trusted providers.`,
      image: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}`,
      languages: {
        en: `https://rents.ma/en/${city}`,
        ar: `https://rents.ma/ar/${city}`,
        fr: `https://rents.ma/fr/${city}`,
      },
    },
  };
}











export default async function HomeCityPage({ params }) {



  const { city } = params;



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
        "name": city,
        "item": `https://rents.ma/en/${city}`
      },
    ]
  };


    // FAQ structured data
    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": `How much does it cost to rent in ${city}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Rental prices in ${city} vary by category: cars from 200 MAD/day, scooters from 100 MAD/day, and riads from 600 MAD/night. Use filters on Rents.ma to find the best rates.`
          }
        },
        {
          "@type": "Question",
          "name": `What documents are needed to rent?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `You generally need a valid ID or passport and a driver’s license for vehicles. Property rentals require passport/ID and a security deposit. Equipment rentals may need a small refundable deposit.`
          }
        },
        {
          "@type": "Question",
          "name": `Where can I pick up my rental?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Pick-up locations are set by each provider: city center offices, airport counters, or direct delivery to your hotel. Details are on each listing page under “Pickup & delivery.”`
          }
        }
      ]
    };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}?page=1`;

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
            id="city-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `Rentals in ${city} | Rents.ma`,
                url: `https://rents.ma/en/${city}`,
                description: `Find cars, tools, electronics, and more for rent in ${city}. Trusted providers on Rents.ma.`,
                mainEntity: {
                  "@type": "ItemList",

                  itemListElement: generateListItems(categories, city),

                },
              }),
            }}
          />




          {/* 2) Organization JSON-LD */}
          <Script type="application/ld+json" id="city-org-ld"
            dangerouslySetInnerHTML={{ __html: JSON.stringify({
              "@context":"https://schema.org",
              "@type":"Organization",
              name:"RENTS.ma",
              url:`https://rents.ma/en/${city}`,
              logo:"https://rents.ma/favicon/android-chrome-512x512.png",
              contactPoint:[{
                "@type":"ContactPoint",
                telephone: '+212-631‑724613',
                contactType:"customer support",
                areaServed:"MA",
                availableLanguage:["English","French","Arabic"]
              }]
            }) }} />

            {/* 3) WebSite + SearchBox JSON-LD */}
            <Script type="application/ld+json" id="city-website-ld"
              dangerouslySetInnerHTML={{ __html: JSON.stringify({
                "@context":"https://schema.org",
                "@type":"WebSite",
                name:"RENTS.ma",
                url:`https://rents.ma/en/${city}`,
                potentialAction:{
                  "@type":"SearchAction",
                  target:`https://rents.ma/en/search?query={search_term_string}`,
                  "query-input":"required name=search_term_string"
                }
              }) }} />


                  {/* Breadcrumb Structured Data */}
            <Script
              type="application/ld+json"
              id="breadcrumb-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify(breadcrumbSchema),
              }}
            />




                {/* 5) FAQ JSON-LD */}
                <Script type="application/ld+json" id="city-faq-ld"
                  dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

                {/* 6) Hidden SEO & A11y headings */}
                <h1 style={visuallyHidden}>Rentals in {city} | Cars, Properties, Equipment & More</h1>
                <h2 style={visuallyHidden}>Discover Top Rental Services in {city}</h2>
                <h3 style={visuallyHidden}>Car rentals · Scooter rentals · Riad rentals · Equipment rentals · And more</h3>

                <h4 style={visuallyHidden}>Explore the Best Rentals in ${city} - Cars, Tools, Electronics & More</h4>

                  {/* 7) Hidden 1000-word city-specific description for SEO */}
                  <p style={visuallyHidden}>{`
                  ${city.charAt(0).toUpperCase() + city.slice(1)}, one of Morocco’s most dynamic destinations, now has every type of rental you need, all on Rents.ma. Whether you’re searching for apartment rentals in ${city}, car rentals in ${city}, motorcycle rentals in ${city}, surf gear near the coast, transportation rentals for groups, office rentals for your remote work, heavy engin rentals for construction, bicycle rentals for city tours, or luxury villa rentals for that perfect getaway, Rents.ma connects you instantly to thousands of vetted providers.

                  Apartment rentals in ${city} range from cozy studios in the historic quarters to modern flats with all amenities in the new districts—ideal for both short stays and extended visits. Car rentals cover everything from compact city cars to spacious SUVs and premium sedans, with rates starting at just 200 MAD/day; flexible hourly, daily, and weekly packages let you explore freely, whether it’s a business trip or an Atlas-mountain adventure.

                  Motorcycle and scooter rentals offer the freedom to weave through traffic and discover hidden alleys—choose classic 125cc models, Vespa-style scooters, or high-powered touring bikes, all supplied with helmets and locks. For cyclists, our bike rentals include traditional bicycles and e-bikes, complete with helmets, locks, and recommended scenic routes.

                  Surf and water-sport rentals are available along Morocco’s Atlantic shores—board delivery straight to your hotel makes catching waves effortless. Group transportation rentals (vans, minibuses, coaches) come with professional drivers and onboard Wi-Fi, perfect for tours, weddings, and corporate retreats.

                  Office and coworking space rentals in ${city} cater to digital nomads and entrepreneurs, featuring high-speed internet, meeting rooms, and 24/7 access. Contractors can find all the heavy equipment they need—excavators, generators, pressure washers and more—with delivery and certified maintenance included.

                  For events of every scale, browse tents, tables, chairs, lighting rigs and sound systems; our event-rental partners handle setup and teardown. Media and tech pros can rent DSLR cameras, drones, laptops, tablets, projectors and sound gear—to livestream, shoot, or present—backed by insurance and tech support.

                  Sports enthusiasts can rent golf clubs at championship courses, tennis rackets at local clubs, football gear for pickup matches, and home-gym equipment for private use.

                  Serving every neighborhood—from the medina to the modern districts—Rents.ma ensures real-time availability, secure payments (credit card, mobile money), optional insurance packages, verified reviews, and multilingual support (EN/FR/AR). Compare prices, read feedback, and book in minutes.

                  Discover why ${city} locals and visitors alike trust Rents.ma for all their rental needs—start your next booking today and unlock the full spectrum of rentals in ${city}.
                  `}</p>




          {/* Render City-Specific Content */}
          <HomeViewCity listingData={listingData} params={params} />
      </MainLayout>


    );



  } catch (error) {
    console.error('Error fetching Listing data:', error);


    return <HomeViewCity params={params} listingData={null} />;
  }


}






HomeCityPage.propTypes = {
  params: PropTypes.shape({

    city: PropTypes.string.isRequired,


  }).isRequired,
};

