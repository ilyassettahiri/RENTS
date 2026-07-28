import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ToursView from 'src/sections/tours-list/tours-list-view';
import Script from 'next/script';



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

function generateItemListStructuredData(listingData) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  if (listingData?.data && Array.isArray(listingData.data) && listingData.data.length > 0) {
    const itemList = listingData.data.map((listing, index) => {
      const attributes = listing?.attributes || listing || {};
      const { title, url, picture, price, currency, city } = attributes;

      const rawPicture = picture || 'https://rents.ma/android-chrome-512x512.png';

      const absoluteImage = rawPicture.startsWith('http')
        ? rawPicture
        : `${imageBaseUrl}${rawPicture}`;


      const tourCitySlug = city?.toLowerCase() || 'morocco';
      const tourUrl = `https://rents.ma/en/tours/${tourCitySlug}/${url || ''}`;

      return {
        '@type': 'ListItem',
        'position': index + 1,
        'item': {
          '@type': 'TouristTrip',
          'name': title || 'Moroccan Guided Tour',
          'image': absoluteImage,
          'url': tourUrl,
          'touristType': ['Adventure Tourist', 'Cultural Tourist'],
          'offers': {
            '@type': 'Offer',
            'priceCurrency': currency || 'MAD',
            'price': String(price || '0'),
            'availability': 'https://schema.org/InStock',
            'url': tourUrl,
          },
        },
      };
    });

    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      'name': 'Top Guided Tours & Excursions in Morocco',
      'numberOfItems': itemList.length,
      'itemListElement': itemList,
    };
  }

  // Fallback to top city destinations
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': 'Popular Tour Destinations in Morocco',
    'numberOfItems': topCitiesInMorocco.length,
    'itemListElement': topCitiesInMorocco.map((city, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'name': `Tours in ${city.name}`,
      'url': `https://rents.ma/en/tours/${city.url}`,
    })),
  };
}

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
    console.error('Error fetching root tours list data:', error);
    return null;
  }
}

// --- Server-Side Metadata Definition ---
export const metadata = {
  title: 'Best Tours in Morocco | Desert Excursions & Guided Trips on Rents.ma',
  description:
    'Discover top-rated guided tours and trips across Morocco on Rents.ma. Explore Sahara desert safaris, city cultural walks, and coastal excursions with verified local organizers.',
  keywords:
    'Best tours in Morocco, Sahara desert tours, Marrakech day trips, Morocco guided excursions, Cultural tours Morocco, Rents.ma tours',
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
    url: 'https://rents.ma/en/tours',
    siteName: 'Rents.ma',
    title: 'Best Tours in Morocco | Desert Excursions & Guided Trips on Rents.ma',
    description:
      'Explore trusted tours across Morocco. Find desert adventures, mountain treks, and city excursions booked directly with top local providers.',
    images: [
      {
        url: 'https://rents.ma/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Best Tours & Travel Excursions in Morocco - Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Tours in Morocco | Desert Excursions & Guided Trips on Rents.ma',
    description:
      'Book authentic Moroccan travel experiences. Compare Sahara excursions, day trips, and local guided tours across all top cities.',
    images: ['https://rents.ma/android-chrome-512x512.png'],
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
  const pageUrl = 'https://rents.ma/en/tours';

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://rents.ma/en' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Tours', 'item': pageUrl },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'What are the most popular tour experiences in Morocco?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'The most popular tour experiences in Morocco include Sahara desert camp safaris in Merzouga and Zagora, Imperial city cultural tours in Marrakech and Fes, Atlas Mountain hiking trips, and coastal water sports in Agadir and Essaouira.',
        },
      },
      {
        '@type': 'Question',
        'name': 'How do I book a guided tour on Rents.ma?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'You can browse verified tour listings across all major Moroccan cities on Rents.ma, compare itineraries and prices, and contact tour organizers directly to secure your booking.',
        },
      },
    ],
  };

  const listingData = await getAllToursData();
  const itemListSchema = generateItemListStructuredData(listingData);

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    'name': 'Best Tours in Morocco | Desert Excursions & Guided Trips on Rents.ma',
    'url': pageUrl,
    'description':
      'Explore top-rated guided tours and travel experiences in Morocco. Book desert camps, city walks, and outdoor trips with trusted local organizers.',
    'mainEntity': itemListSchema,
  };

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Structured Data Scripts */}
      <Script
        type="application/ld+json"
        id="tours-webpage-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <Script
        type="application/ld+json"
        id="breadcrumb-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Script
        type="application/ld+json"
        id="tours-faq-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Script
        type="application/ld+json"
        id="tours-itemlist-structured-data"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      {/* Visually hidden heading for document outline parity */}
      <h1 style={{ display: 'none' }}>Best Tours and Guided Excursions in Morocco</h1>

      <ToursView listingData={listingData} />
    </MainLayout>
  );
}
