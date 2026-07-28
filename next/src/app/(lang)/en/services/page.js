import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ServicesView from 'src/sections/services-list/services-list-view';
import Script from 'next/script';

// --- Helper Functions and Constants ---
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

const generateCityServicesListItems = (cities) =>
  cities.map((city, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': `Services in ${city.name}`,
    'url': `https://rents.ma/en/services/${city.url}`,
  }));

// --- Server-Side Metadata Config ---
export const metadata = {
  title: 'Professional Services in Morocco | Rents.ma',
  description:
    'Discover a wide range of professional services across Morocco on Rents.ma. From home maintenance to personal care, connect directly with reliable local providers nationwide.',
  keywords:
    'Professional services in Morocco, Home maintenance services, Personal care services, Local service providers Morocco, Handyman Morocco, Rents.ma services',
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
    url: 'https://rents.ma/en/services',
    siteName: 'Rents.ma',
    title: 'Professional Services in Morocco | Rents.ma',
    description:
      'Explore reliable professional services in Morocco. Connect directly with trusted providers for home maintenance, personal care, and specialized local tasks.',
    images: [
      {
        url: 'https://rents.ma/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Professional Services in Morocco - Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Professional Services in Morocco | Rents.ma',
    description:
      'Discover professional services across Morocco. Connect with reliable providers for home maintenance, local assistance, and professional needs.',
    images: ['https://rents.ma/android-chrome-512x512.png'],
  },
  alternates: {
    canonical: 'https://rents.ma/en/services',
    languages: {
      en: 'https://rents.ma/en/services',
      fr: 'https://rents.ma/fr/services',
    },
  },
};

// --- Dynamic Data Fetching Function ---
async function getGeneralServicesData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/service/search?page=1`;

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
    console.error('Error fetching general listing data:', error);
    return null;
  }
}

// --- Page Component ---
export default async function ServicesPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Services', 'item': 'https://rents.ma/en/services' },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'How do I contact service providers in Morocco on Rents.ma?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'Browse through listed service categories, filter by your city, and contact local professionals directly through their listed phone or contact options on Rents.ma.',
        },
      },
      {
        '@type': 'Question',
        'name': 'What types of services can I find on Rents.ma?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'You can find home maintenance, personal care, events and equipment assistance, transport services, and specialized professional services across major Moroccan cities.',
        },
      },
    ],
  };

  const listingData = await getGeneralServicesData();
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
          'name': attributes.title || 'Service Listing',
          'url': `https://rents.ma/en/services/${citySlug}/${itemUrl}`,
        };
      })
    : generateCityServicesListItems(topCitiesInMorocco);

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    'name': 'Professional Services in Morocco | Rents.ma',
    'url': 'https://rents.ma/en/services',
    'description':
      'Explore trusted professional services in Morocco. Connect with providers for home maintenance, personal care, and specialized local tasks.',
    'mainEntity': {
      '@type': 'ItemList',
      'itemListElement': dynamicListItems,
    },
  };

  return (
    <MainLayout headerOnDark headerColor="white">
      <Script
        type="application/ld+json"
        id="services-page-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <Script
        type="application/ld+json"
        id="breadcrumb-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Script
        type="application/ld+json"
        id="services-faq-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Hidden semantic heading for visual/accessibility parity */}
      <h1 style={{ display: 'none' }}>Professional Services in Morocco</h1>

      <ServicesView listingData={listingData} />
    </MainLayout>
  );
}
