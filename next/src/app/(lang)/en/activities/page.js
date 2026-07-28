import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ActivitiesView from 'src/sections/activities-list/activities-list-view';
import Script from 'next/script';

// --- Static Location Configuration ---
const topCitiesInMorocco = [
  { name: 'Marrakech', url: 'marrakech' },
  { name: 'Agadir', url: 'agadir' },
  { name: 'Casablanca', url: 'casablanca' },
  { name: 'Fes', url: 'fes' },
  { name: 'Tangier', url: 'tangier' },
  { name: 'Rabat', url: 'rabat' },
  { name: 'Taghazout', url: 'taghazout' },
  { name: 'Tamraght', url: 'tamraght' },
  { name: 'Tetouan', url: 'tetouan' },
  { name: 'Essaouira', url: 'essaouira' },
  { name: 'Chefchaouen', url: 'chefchaouen' },
  { name: 'Merzouga', url: 'merzouga' },
  { name: 'Ouarzazate', url: 'ouarzazate' },
  { name: 'Errachidia', url: 'errachidia' },
  { name: 'Dakhla', url: 'dakhla' },
  { name: 'Hoceima', url: 'hoceima' },
  { name: 'Imsouane', url: 'imsouane' },
];

const generateCityActivitiesListItems = (cities) =>
  cities.map((city, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': `Activities in ${city.name}`,
    'url': `https://rents.ma/en/activities/${city.url}`,
  }));

// --- Metadata Configuration ---
export const metadata = {
  title: 'Best Activities in Morocco - Top Tours & Experiences | Rents.ma',
  description:
    'Discover the best activities in Morocco on Rents.ma. From Marrakech desert tours to Taghazout surfing and cultural excursions, book top-rated local experiences.',
  keywords:
    'Best activities in Morocco, Moroccan experiences, Cultural tours Morocco, Adventure activities Morocco, Marrakech desert tours, Taghazout surf lessons, Rents.ma activities',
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
      'Explore the finest activities in Morocco. Discover top-rated guided tours, desert excursions, and watersports from trusted local hosts on Rents.ma.',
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
      'Discover top-rated activities across Morocco. Find local favorites, guided tours, and unique outdoor adventures.',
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
        'name': 'What are the top activities to do in Morocco?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'Popular activities in Morocco include Sahara desert quad biking & camel tours in Marrakech/Ouarzazate, surf sessions in Taghazout and Imsouane, historical medina tours in Fes, and boat rentals along the coast.',
        },
      },
      {
        '@type': 'Question',
        'name': 'How do I book activities on Rents.ma?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'Browse our verified activity listings across major Moroccan cities, choose your preferred dates, and connect directly with verified local hosts and experience providers.',
        },
      },
    ],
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

    // Dynamically build Schema.org ItemList from actual fetched activities
    const activitiesList = listingData?.data || [];
    const dynamicActivitiesListSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      'name': 'Featured Activities in Morocco',
      'numberOfItems': activitiesList.length,
      'itemListElement': activitiesList.slice(0, 10).map((activity, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'item': {
          '@type': 'Event',
          'name': activity.attributes?.title || activity.title || 'Moroccan Activity',
          'description': activity.attributes?.meta_description || activity.attributes?.description || '',
          'location': {
            '@type': 'Place',
            'name': activity.attributes?.city || 'Morocco',
            'address': {
              '@type': 'PostalAddress',
              'addressLocality': activity.attributes?.city || 'Morocco',
              'addressCountry': 'MA',
            },
          },
          'offers': {
            '@type': 'Offer',
            'price': String(activity.attributes?.price || '0'),
            'priceCurrency': activity.attributes?.currency || 'MAD',
            'availability': 'https://schema.org/InStock',
          },
        },
      })),
    };

    const webPageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      'name': 'Best Activities in Morocco | Rents.ma',
      'url': 'https://rents.ma/en/activities',
      'description':
        'Explore the finest activities in Morocco. Discover top-rated experiences and book your next adventure with trusted listings.',
      'mainEntity': {
        '@type': 'ItemList',
        'itemListElement': generateCityActivitiesListItems(topCitiesInMorocco),
      },
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="webpage-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
        />
        <Script
          type="application/ld+json"
          id="activities-itemlist-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(dynamicActivitiesListSchema) }}
        />
        <Script
          type="application/ld+json"
          id="breadcrumb-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <Script
          type="application/ld+json"
          id="faq-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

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
