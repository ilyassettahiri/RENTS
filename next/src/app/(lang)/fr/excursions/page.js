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
    "name": `Excursions à ${city.name}`,
    "url": `https://rents.ma/fr/excursions/${city.url}`,
  }));

// --- Server-Side Static Metadata ---
export const metadata = {
  title: 'Excursions & Circuits Guidés au Maroc | Rents.ma',
  description:
    'Découvrez et réservez une large sélection d’excursions, de sorties à la journée et de circuits en plein air à travers le Maroc sur Rents.ma. Connectez-vous avec des guides locaux de confiance.',
  keywords: 'Excursions au Maroc, Circuits touristiques Maroc, Visites guidées Maroc, Sorties en plein air Maroc, Prestataires de confiance Maroc, Rents.ma excursions',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr/excursions',
    title: 'Excursions & Circuits Guidés au Maroc | Rents.ma',
    description:
      'Explorez des excursions fiables et des activités touristiques au Maroc. Connectez-vous directement avec des professionnels locaux pour vos excursions.',
    images: [
      {
        url: '/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Excursions et Circuits Guidés au Maroc | Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Excursions & Circuits Guidés au Maroc | Rents.ma',
    description:
      'Découvrez les meilleures excursions et circuits touristiques au Maroc. Connectez-vous avec des guides et agences vérifiés.',
    image: '/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/fr/excursions',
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
      { "@type": "ListItem", "position": 1, "name": "accueil", "item": "https://rents.ma/fr" },
      { "@type": "ListItem", "position": 2, "name": "excursions", "item": "https://rents.ma/fr/excursions" },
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

  // Switch context caching policies dynamically based on verification tokens
  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      throw new Error(`Failed to fetch marketplace data: ${res.status}`);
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
              "name": "Excursions au Maroc | Rents.ma",
              "url": "https://rents.ma/fr/excursions",
              "description":
                "Découvrez des activités en plein air et des visites guidées authentiques au Maroc. Filtrez par destination touristique principale.",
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

    // Render layout wrapper safely even during backend downtime
    return (
      <MainLayout headerOnDark headerColor="white">
        <ExcursionsView listingData={null} />
      </MainLayout>
    );
  }
}
