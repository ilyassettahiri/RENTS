import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ToursView from 'src/sections/tours-list/tours-list-view';
import Script from 'next/script';

// --- Helper Functions and Constants ---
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

const generateCityToursListItems = (cities) =>
  cities.map((city, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `Tours in ${city.name}`,
    url: `https://rents.ma/en/tours/${city.url}`,
  }));

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getAllToursData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/tour/search?page=1`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
    },
  };

  // Condition caching execution state based on identity profile context
  if (authToken) {
    // Authenticated users bypass local framework cache definitions entirely
    fetchOptions.cache = 'no-store';
  } else {
    // Unauthenticated traffic is safely retained on 10-minute intervals
    fetchOptions.next = { revalidate: 600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      return null;
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching root tours list data:', error);
    return null;
  }
}

// --- Server-Side Metadata Definition ---
export const metadata = {
  title: 'Best Tours in Morocco - Trusted Travel on Rents.ma',
  description:
    'Discover the best tours in Morocco on Rents.ma. From adventure trips to cultural experiences, explore top travel destinations and book your next tour with trusted listings.',
  keywords:
    'Best tours in Morocco, Moroccan tours, Adventure Morocco, Cultural tours Morocco, Trusted tours on Rents.ma',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/en/tours',
    title: 'Best Tours in Morocco - Trusted Travel on Rents.ma',
    description:
      'Explore the finest tours in Morocco. Find and book trusted travel experiences, from adventure tours to cultural journeys.',
    images: [
      {
        url: '/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Best Tours in Morocco - Trusted Travel on Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Tours in Morocco - Trusted Travel on Rents.ma',
    description:
      'Discover top-rated tours across Morocco. Find local favorites and international travel experiences for your next adventure.',
    image: '/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/en/tours',
    languages: {
      en: 'https://rents.ma/en/tours',
      fr: 'https://rents.ma/fr/tours',
    },
  },
};

// --- Page Component ---
export default async function ToursPage() {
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
        "name": "Tours",
        "item": "https://rents.ma/en/tours"
      },
    ]
  };

  const listingData = await getAllToursData();

  if (!listingData) {
    return <ToursView listingData={null} />;
  }

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="tours-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: 'Best Tours in Morocco - Trusted Travel on Rents.ma',
            url: 'https://rents.ma/en/tours',
            description: 'Explore the best tours in Morocco. Discover top-rated travel experiences and book your next journey with trusted listings.',
            mainEntity: {
              "@type": "ItemList",
              itemListElement: generateCityToursListItems(topCitiesInMorocco),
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

      {/* Render Tours Layout View Component */}
      <ToursView listingData={listingData} />
    </MainLayout>
  );
}
