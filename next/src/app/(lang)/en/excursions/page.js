import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ExcursionsView from 'src/sections/excursions-list/excursions-list-view';
import Script from 'next/script';

// --- Configuration Constants ---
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

const generateCityExcursionsListItems = (cities) =>
  cities.map((city, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": `Excursions in ${city.name}`,
    "url": `https://rents.ma/en/excursions/${city.url}`,
  }));

// --- Server-Side Static Metadata ---
export const metadata = {
  title: 'Excursions & Guided Tours in Morocco | Rents.ma',
  description:
    'Discover and book a wide range of excursions, day trips, and guided outdoor experiences across Morocco on Rents.ma. Connect directly with trusted local providers nationwide.',
  keywords: 'Excursions in Morocco, Guided tours Morocco, Day trips Morocco, Outdoor activities Morocco, Trusted tour providers Morocco, Rents.ma tours',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/en/excursions',
    title: 'Excursions & Guided Tours in Morocco | Rents.ma',
    description:
      'Explore reliable excursions and tour services across Morocco. Connect with trusted providers for day trips, desert tours, and local activities.',
    images: [
      {
        url: '/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Excursions and Guided Tours in Morocco | Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Excursions & Guided Tours in Morocco | Rents.ma',
    description:
      'Discover unique excursions and outdoor activities across Morocco. Connect with verified tour operators and local guides.',
    image: '/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/en/excursions',
    languages: {
      en: 'https://rents.ma/en/excursions',
      fr: 'https://rents.ma/fr/excursions',
    },
  },
};

// --- Page Component ---
export default async function ExcursionsPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://rents.ma/en" },
      { "@type": "ListItem", "position": 2, "name": "Excursions", "item": "https://rents.ma/en/excursions" },
    ]
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/excursion/search?page=1`;
  const authToken = cookies().get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
  };

  const fetchOptions = {
    method: 'GET',
    headers,
  };

  // Determine caching policy dynamically based on user identity state
  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      throw new Error(`Failed to fetch listing marketplace data: ${res.status}`);
    }

    const listingData = await res.json();

    return (
      <MainLayout headerOnDark headerColor="white">
        {/* Page Context Structured Data */}
        <Script
          type="application/ld+json"
          id="excursions-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              "name": "Excursions in Morocco | Rents.ma",
              "url": "https://rents.ma/en/excursions",
              "description":
                "Explore trusted outdoor excursions and guided trips across Morocco. Filter by key tourist cities and connect with authentic operators.",
              "mainEntity": {
                "@type": "ItemList",
                "itemListElement": generateCityExcursionsListItems(topCitiesInMorocco),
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

        <ExcursionsView listingData={listingData} />
      </MainLayout>
    );
  } catch (error) {
    console.error('Error fetching Listing data:', error);

    // Fallback to layout context framework state even under runtime API failure
    return (
      <MainLayout headerOnDark headerColor="white">
        <ExcursionsView listingData={null} />
      </MainLayout>
    );
  }
}
