import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ExcursionsView from 'src/sections/excursions-list/excursions-list-view';
import Script from 'next/script';

// --- Configuration Constants ---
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

const generateCityExcursionsListItems = (cities) =>
  cities.map((city, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': `Excursions in ${city.name}`,
    'url': `https://rents.ma/en/excursions/${city.url}`,
  }));

// --- Server-Side Static Metadata ---
export const metadata = {
  title: 'Excursions & Guided Tours in Morocco | Rents.ma',
  description:
    'Discover and book a wide range of excursions, day trips, and guided outdoor experiences across Morocco on Rents.ma. Connect directly with trusted local providers nationwide.',
  keywords:
    'Excursions in Morocco, Guided tours Morocco, Day trips Morocco, Outdoor activities Morocco, Trusted tour providers Morocco, Desert tours Morocco, Rents.ma tours',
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
    url: 'https://rents.ma/en/excursions',
    siteName: 'Rents.ma',
    title: 'Excursions & Guided Tours in Morocco | Rents.ma',
    description:
      'Explore reliable excursions and tour services across Morocco. Connect with trusted providers for day trips, desert tours, and local activities.',
    images: [
      {
        url: 'https://rents.ma/android-chrome-512x512.png',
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
    images: ['https://rents.ma/android-chrome-512x512.png'],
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
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Excursions', 'item': 'https://rents.ma/en/excursions' },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'How do I book an excursion in Morocco on Rents.ma?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'You can browse local excursion listings on Rents.ma, choose your preferred destination or activity, and contact verified tour operators directly to finalize dates and details.',
        },
      },
      {
        '@type': 'Question',
        'name': 'What types of day trips and tours are available?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'Options include Sahara desert excursions, Atlas Mountain trekking, Marrakech city tours, coastal day trips in Agadir and Essaouira, and cultural historical visits in Fes.',
        },
      },
    ],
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

  // Dynamic cache policy based on user session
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
    const fetchedItems = listingData?.data || [];

    // Dynamically build ItemList from fetched backend results when present
    const dynamicListItems = fetchedItems.length > 0
      ? fetchedItems.map((item, index) => {
          const attributes = item.attributes || item;
          const citySlug = attributes.city?.toLowerCase() || 'morocco';
          const itemUrl = attributes.url || attributes.slug || item.id;
          return {
            '@type': 'ListItem',
            'position': index + 1,
            'name': attributes.title || 'Excursion in Morocco',
            'url': `https://rents.ma/en/excursions/${citySlug}/${itemUrl}`,
          };
        })
      : generateCityExcursionsListItems(topCitiesInMorocco);

    const webpageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      'name': 'Excursions in Morocco | Rents.ma',
      'url': 'https://rents.ma/en/excursions',
      'description':
        'Explore trusted outdoor excursions and guided trips across Morocco. Filter by key tourist cities and connect with authentic operators.',
      'mainEntity': {
        '@type': 'ItemList',
        'itemListElement': dynamicListItems,
      },
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="excursions-page-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webpageSchema) }}
        />
        <Script
          type="application/ld+json"
          id="breadcrumb-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <Script
          type="application/ld+json"
          id="excursions-faq-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        {/* Hidden semantic heading for visual/accessibility zone parity */}
        <h1 style={{ display: 'none' }}>Excursions & Guided Tours in Morocco</h1>

        <ExcursionsView listingData={listingData} />
      </MainLayout>
    );
  } catch (error) {
    console.error('Error fetching Listing data:', error);

    const fallbackWebpageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      'name': 'Excursions in Morocco | Rents.ma',
      'url': 'https://rents.ma/en/excursions',
      'description':
        'Explore trusted outdoor excursions and guided trips across Morocco. Filter by key tourist cities and connect with authentic operators.',
      'mainEntity': {
        '@type': 'ItemList',
        'itemListElement': generateCityExcursionsListItems(topCitiesInMorocco),
      },
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="excursions-page-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(fallbackWebpageSchema) }}
        />
        <Script
          type="application/ld+json"
          id="breadcrumb-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <Script
          type="application/ld+json"
          id="excursions-faq-structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        <h1 style={{ display: 'none' }}>Excursions & Guided Tours in Morocco</h1>

        <ExcursionsView listingData={null} />
      </MainLayout>
    );
  }
}
