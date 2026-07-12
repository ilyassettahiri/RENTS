import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ActivitiesView from 'src/sections/activities-list/activities-list-view';
import Script from 'next/script';

// --- Configuration des Villes Principales ---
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

const generateCityActivitiesListItems = (cities) =>
  cities.map((city, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": `Activités à ${city.name}`,
    "url": `https://rents.ma/fr/activities/${city.url}`,
  }));

// --- Métadonnées Statiques ---
export const metadata = {
  title: 'Activités au Maroc - Expériences Inoubliables sur Rents.ma',
  description:
    'Découvrez les meilleures activités au Maroc sur Rents.ma. Explorez une sélection variée d’expériences uniques et réservez votre prochaine aventure avec des prestataires de confiance.',
  keywords: 'Activités au Maroc, Meilleures activités au Maroc, Expériences au Maroc, Aventures au Maroc, Prestataires de confiance',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr/activities',
    title: 'Activités au Maroc - Expériences Inoubliables sur Rents.ma',
    description:
      'Explorez les meilleures activités au Maroc. Découvrez des expériences uniques et réservez votre prochaine aventure avec des prestataires de confiance sur Rents.ma.',
    images: [
      {
        url: '/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Activités au Maroc - Expériences Inoubliables sur Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Activités au Maroc - Expériences Inoubliables sur Rents.ma',
    description:
      'Découvrez les meilleures activités au Maroc sur Rents.ma. Explorez une variété d’expériences uniques pour vivre des aventures inoubliables.',
    image: '/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/fr/activities',
    languages: {
      en: 'https://rents.ma/en/activities',
      fr: 'https://rents.ma/fr/activities',
    },
  },
};

// --- Composant Page ---
export default async function ActivitiesPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "accueil", "item": "https://rents.ma/fr" },
      { "@type": "ListItem", "position": 2, "name": "Activités", "item": "https://rents.ma/fr/activities" },
    ]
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
      throw new Error(`Erreur lors du chargement des activités: ${response.status}`);
    }

    const listingData = await response.json();

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="activities-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: 'Activités au Maroc | Rents.ma',
              url: 'https://rents.ma/fr/activities',
              description:
                'Découvrez les meilleures activités au Maroc sur Rents.ma. Explorez une sélection d’expériences uniques et réservez votre prochaine aventure avec des prestataires de confiance.',
              mainEntity: {
                "@type": "ItemList",
                itemListElement: generateCityActivitiesListItems(topCitiesInMorocco),
              },
            }),
          }}
        />

        <Script id="breadcrumb-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

        {/* Balise sémantique h1 masquée proprement pour le SEO et le balisage de page */}
        <h1 style={{ display: 'none' }}>Meilleures Activités et Expériences au Maroc</h1>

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
