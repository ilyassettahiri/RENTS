import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import HomeViewCity from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

const categories = [
  { value: 'motorcycles', label: 'Motorcycles' },
  { value: 'surf', label: 'Surf' },
  { value: 'cars', label: 'Cars' },
  { value: 'villas', label: 'Villas' },
  { value: 'apartments', label: 'Apartments' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'bicycles', label: 'Bicycles' },
  { value: 'boats', label: 'Boats' },
  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'riads', label: 'Riads' },
  { value: 'scooters', label: 'Scooters' },
  { value: 'caravans', label: 'Caravans' },
];

const generateListItems = (categoriesList, city) =>
  categoriesList.map((category, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": `${category.label} rentals in ${city}`,
    "url": `https://rents.ma/en/${city}/${category.value}-rentals`,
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
          url: '/android-chrome-512x512.png',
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
      image: '/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}`,
      languages: {
        en: `https://rents.ma/en/${city}`,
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
      { "@type": "ListItem", "position": 1, "name": "home", "item": "https://rents.ma/en" },
      { "@type": "ListItem", "position": 2, "name": city, "item": `https://rents.ma/en/${city}` },
    ]
  };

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

  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
    },
  };

  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const response = await fetch(listingEndpoint, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch city data: ${response.status}`);
    }

    const listingData = await response.json();

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="city-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              "@id": `https://rents.ma/en/${city}/#webpage`,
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

        <Script
          type="application/ld+json"
          id="city-org-ld"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "RENTS.ma",
              url: `https://rents.ma/en/${city}`,
              logo: "https://rents.ma/android-chrome-512x512.png",
              contactPoint: [{
                "@type": "ContactPoint",
                telephone: '+212-673-044836',
                contactType: "customer support",
                areaServed: "MA",
                availableLanguage: ["English", "French", "Arabic"]
              }]
            }),
          }}
        />

        <Script
          type="application/ld+json"
          id="city-website-ld"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "RENTS.ma",
              url: `https://rents.ma/en/${city}`,
              potentialAction: {
                "@type": "SearchAction",
                target: `https://rents.ma/en/search?query={search_term_string}`,
                "query-input": "required name=search_term_string"
              }
            }),
          }}
        />

        <Script id="breadcrumb-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
        <Script id="city-faq-ld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

        {/* Semantic clean H1 element accessible to SEO crawlers directly */}
        <h1 style={{ display: 'none' }}>{`Rentals in ${city} | Cars, Properties, Equipment & More`}</h1>

        <HomeViewCity listingData={listingData} params={params} />
      </MainLayout>
    );

  } catch (error) {
    console.error('Error fetching Listing data:', error);
    return (
      <MainLayout headerOnDark headerColor="white">
        <HomeViewCity params={params} listingData={null} />
      </MainLayout>
    );
  }
}

HomeCityPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
