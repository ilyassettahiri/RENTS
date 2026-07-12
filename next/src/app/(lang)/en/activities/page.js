import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ActivitiesView from 'src/sections/activities-list/activities-list-view';
import Script from 'next/script';

// --- Static Location Configuration ---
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

const generateCityActivitiesListItems = (cities) =>
  cities.map((city, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": `Activities in ${city.name}`,
    "url": `https://rents.ma/en/activities/${city.url}`,
  }));

// --- Static Metadata Mapping ---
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
        url: '/android-chrome-512x512.png',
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
    image: '/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/en/activities',
    languages: {
      en: 'https://rents.ma/en/activities',
      fr: 'https://rents.ma/fr/activities',
    },
  },
};

// --- Page Component ---
export default async function ActivitiesPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "home", "item": "https://rents.ma/en" },
      { "@type": "ListItem", "position": 2, "name": "activities", "item": "https://rents.ma/en/activities" },
    ]
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/activitie/search?page=1`;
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
      throw new Error(`Failed to load activities stream: ${response.status}`);
    }

    const listingData = await response.json();

    return (
      <MainLayout headerOnDark headerColor="white">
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
                itemListElement: generateCityActivitiesListItems(topCitiesInMorocco),
              },
            }),
          }}
        />

        <Script id="breadcrumb-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

        {/* Clean layout-friendly accessibility outline heading */}
        <h1 style={{ display: 'none' }}>Best Activities and Experiences in Morocco</h1>

        <ActivitiesView listingData={listingData} />
      </MainLayout>
    );

  } catch (error) {
    console.error('Error fetching Listing data:', error);
    return (
      <MainLayout headerOnDark headerColor="white">
        <ActivitiesView listingData={null} />
      </MainLayout>
    );
  }
}
