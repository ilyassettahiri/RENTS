import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ServicesView from 'src/sections/services-list/services-list-view';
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

const generateCityJobsListItems = (cities) =>
  cities.map((city, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `Services in ${city.name}`,
    url: `https://rents.ma/en/services/${city.url}`,
  }));

// --- Server-Side Metadata Config ---
export const metadata = {
  title: 'Services in Morocco - Trusted Providers on Rents.ma',
  description:
    'Discover a wide range of professional services across Morocco on Rents.ma. From home maintenance to personal care, connect with reliable providers to meet your needs nationwide.',
  keywords: 'Professional services in Morocco, Home maintenance services, Personal care services, Trusted service providers in Morocco, Services on Rents.ma',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/en/services',
    title: 'Services in Morocco - Trusted Providers on Rents.ma',
    description:
      'Explore reliable professional services in Morocco. Connect with trusted providers for home maintenance, personal care, and more.',
    images: [
      {
        url: '/android-chrome-512x512.png',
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
    image: '/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/en/services',
    languages: {
      en: 'https://rents.ma/en/services',
      fr: 'https://rents.ma/fr/services',
    },
  },
};

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getGeneralServicesData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/service/search?page=1`;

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
    console.error('Error fetching general listing data:', error);
    return null;
  }
}

// --- Page Component ---
export default async function ServicesPage() {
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
        "name": "services",
        "item": 'https://rents.ma/en/services'
      },
    ]
  };

  const listingData = await getGeneralServicesData();

  // Handle errors gracefully by falling back to grid boundaries without failing layouts
  if (!listingData) {
    return <ServicesView listingData={null} />;
  }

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
            name: 'Services in Morocco | Rents.ma',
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
}
