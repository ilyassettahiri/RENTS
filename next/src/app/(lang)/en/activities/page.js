import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ActivitiesView from 'src/sections/activities-list/activities-list-view';
import Script from 'next/script';

// --- Helper Functions and Constants ---
const topCitiesInMorocco = [
  { name: 'Taghazout', url: 'taghazout' },
  { name: 'Tamraght', url: 'tamraght' },
  { name: 'Agadir', url: 'agadir' },
  { name: 'Marrakech', url: 'marrakech' },
  { name: 'Imsouane', url: 'imsouane' },
  { name: 'Dakhla', url: 'dakhla' },
  { name: 'Essaouira', url: 'essaouira' },
  { name: 'Merzouga', url: 'merzouga' },
  { name: 'Casablanca', url: 'casablanca' },
  { name: 'Tangier', url: 'tangier' },
  { name: 'Fes', url: 'fes' },
  { name: 'Rabat', url: 'rabat' },
  { name: 'Ouarzazate', url: 'ouarzazate' },
  { name: 'Chefchaouen', url: 'chefchaouen' },
];

const generateCityActivitiesListItems = (cities) =>
  cities.map((city, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': `Activities in ${city.name}`,
    'url': `https://rents.ma/en/activities/${city.url}`,
  }));

// --- Server-Side Metadata Config ---
export const metadata = {
  title: 'Best Activities & Experiences in Morocco | Rents.ma',
  description:
    'Discover and book top activities in Morocco on Rents.ma. From surf lessons and quad biking to desert excursions and cultural tours, explore trusted listings nationwide.',
  keywords:
    'Best activities in Morocco, Moroccan experiences, Surf lessons Taghazout, Quad biking Agadir, Cultural tours Morocco, Desert excursions, Rents.ma activities',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/en/activities',
    siteName: 'Rents.ma',
    title: 'Best Activities & Experiences in Morocco | Rents.ma',
    description:
      'Explore the finest activities and outdoor adventures in Morocco. Book directly with trusted local providers for surf sessions, desert trips, and guided tours.',
    images: [
      {
        url: 'https://rents.ma/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Best Activities in Morocco - Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Activities & Experiences in Morocco | Rents.ma',
    description:
      'Discover top-rated activities across Morocco. Find local favorites, surf lessons, and unique outdoor adventures.',
    images: ['https://rents.ma/android-chrome-512x512.png'],
  },
  alternates: {
    canonical: 'https://rents.ma/en/activities',
    languages: {
      en: 'https://rents.ma/en/activities',
      fr: 'https://rents.ma/fr/activities',
    },
  },
};

// --- Dynamic Data Fetching Function ---
async function getGeneralActivitiesData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/activitie/search?page=1`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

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
    fetchOptions.next = { revalidate: 600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      return null;
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching general activities listing data:', error);
    return null;
  }
}

// --- Page Component ---
export default async function ActivitiesPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Activities', 'item': 'https://rents.ma/en/activities' },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'How do I book activities in Morocco on Rents.ma?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'Browse through listed activity categories, filter by your preferred city or surf spot, and contact verified experience providers directly on Rents.ma.',
        },
      },
      {
        '@type': 'Question',
        'name': 'What types of activities can I find on Rents.ma?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'You can find surf lessons, quad biking, sandboarding, water sports, guided day trips, and cultural experiences across major Moroccan destinations like Taghazout, Agadir, and Marrakech.',
        },
      },
    ],
  };

  const listingData = await getGeneralActivitiesData();
  const fetchedItems = listingData?.data || [];

  // Build dynamic ItemList or fall back to top city hubs
  const dynamicListItems = fetchedItems.length > 0
    ? fetchedItems.map((item, index) => {
        const attributes = item.attributes || item;
        const citySlug = attributes.city?.toLowerCase() || 'morocco';
        const itemUrl = attributes.url || attributes.slug || item.id;
        return {
          '@type': 'ListItem',
          'position': index + 1,
          'name': attributes.title || 'Activity Listing',
          'url': `https://rents.ma/en/activities/${citySlug}/${itemUrl}`,
        };
      })
    : generateCityActivitiesListItems(topCitiesInMorocco);

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    'name': 'Best Activities & Experiences in Morocco | Rents.ma',
    'url': 'https://rents.ma/en/activities',
    'description':
      'Explore top activities and outdoor experiences in Morocco. Connect with trusted local operators for surf lessons, desert trips, and quad excursions.',
    'mainEntity': {
      '@type': 'ItemList',
      'itemListElement': dynamicListItems,
    },
  };

  return (
    <MainLayout headerOnDark headerColor="white">
      <Script
        type="application/ld+json"
        id="activities-page-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <Script
        type="application/ld+json"
        id="breadcrumb-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Script
        type="application/ld+json"
        id="activities-faq-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Hidden semantic heading for visual/accessibility parity */}
      <h1 style={{ display: 'none' }}>Best Activities & Experiences in Morocco</h1>

      <ActivitiesView listingData={listingData} />
    </MainLayout>
  );
}
