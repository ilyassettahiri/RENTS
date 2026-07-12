import MainLayout from 'src/layouts/main';
import Script from 'next/script';
import { cookies } from 'next/headers';
import HomeView from 'src/sections/home/home-view';

export const metadata = {
  title: 'Rent Anything in Morocco: Cars, Bikes & More | Rentals in Morocco',
  description: 'Browse Morocco’s top rental options on Rents.ma. Rent cars, homes, bikes, and more from a reliable platform that makes renting easy.',
  robots: 'index,follow',
  keywords: 'Rentals in Morocco, Car rentals, Property rentals, Bike rentals, Equipment rentals, Agadir rentals, Marrakech rentals, Casablanca rentals',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/en',
    title: 'Morocco’s Leading Marketplace for Rentals',
    description: 'Find trusted rental options for cars, bikes, properties, and equipment in Morocco.',
    images: [
      {
        url: '/android-chrome-512x512.png',
        width: 512,
        height: 512,
        alt: 'Your Trusted Rental Marketplace in Morocco',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Morocco’s Leading Marketplace for Rentals',
    description: 'Discover Rents.ma, your one-stop destination for trusted rental services in Morocco.',
    image: '/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/en',
    languages: {
      en: 'https://rents.ma/en',
      fr: 'https://rents.ma/fr',
    },
  },
};

export default async function HomePage() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const homeEndpoint = `${API_URL}/home`;
  const authToken = cookies().get('authToken')?.value;

  // 1. Build common request initialization values
  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
    },
  };

  // 2. Condition caching execution state based on identity profile context
  if (authToken) {
    // Authenticated users bypass local framework cache definitions entirely
    fetchOptions.cache = 'no-store';
  } else {
    // Unauthenticated traffic is safely retained on 10-minute intervals
    fetchOptions.next = { revalidate: 600 };
  }

  try {
    const response = await fetch(homeEndpoint, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch home data: ${response.status}`);
    }

    const homeData = await response.json();

    return (
      <MainLayout headerOnDark>
        {/* Page-Specific WebPage Schema */}
        <Script
          type="application/ld+json"
          id="homepage-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              "@id": "https://rents.ma/en/#webpage",
              "name": "Home",
              "url": "https://rents.ma/en",
              "description": "Browse Morocco’s top rental options on Rents.ma. Rent cars, homes, bikes, and more from a reliable platform that makes renting easy.",
            }),
          }}
        />

        <HomeView homeData={homeData} />
      </MainLayout>
    );

  } catch (error) {
    console.error("SSR Data Retrieval Failed:", error);
    return (
      <MainLayout headerOnDark>
        <HomeView homeData={null} />
      </MainLayout>
    );
  }
}
