import MainLayout from 'src/layouts/main';
import Script from 'next/script';
import { cookies } from 'next/headers';
import HomeView from 'src/sections/home/home-view';

export const metadata = {
  title: 'Le principal marché de location au Maroc - Rents.ma',
  description: 'le principal marché de location au Maroc. Trouvez et louez rapidement voitures, maisons, vélos et équipements grâce à un service sécurisé et fiable.',
  robots: 'index,follow',
  keywords: 'Locations au Maroc, Locations de voitures, Locations de propriétés, Locations de vélos, Locations d’équipements, Locations Marrakech, Locations Casablanca',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr',
    title: 'Le principal marché de location au Maroc',
    description: 'Trouvez des options de location fiables pour des voitures, vélos, propriétés et équipements au Maroc.',
    images: [
      {
        url: '/android-chrome-512x512.png',
        width: 512,
        height: 512,
        alt: 'Découvrez le principal marché de location au Maroc',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Le principal marché de location au Maroc',
    description: 'Découvrez Rents.ma, votre destination unique pour des services de location fiables au Maroc.',
    image: '/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/fr',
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

  // 1. Construire les paramètres de la requête de base
  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
    },
  };

  // 2. Gestion intelligente du cache SSR selon le profil de session
  if (authToken) {
    // Les utilisateurs connectés évitent le cache pour charger les favoris en temps réel
    fetchOptions.cache = 'no-store';
  } else {
    // Les invités partagent une version en cache mise à jour toutes les 10 minutes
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
        {/* Schéma JSON-LD spécifique à la page d'accueil (Version Française) */}
        <Script
          type="application/ld+json"
          id="homepage-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              "@id": "https://rents.ma/fr/#webpage",
              "name": "Accueil - Rents.ma",
              "url": "https://rents.ma/fr",
              "description": "Découvrez le principal marché de location au Maroc. Trouvez des voitures, vélos, propriétés et équipements à louer dans des villes comme Marrakech et Casablanca.",
            }),
          }}
        />

        <HomeView homeData={homeData} />
      </MainLayout>
    );

  } catch (error) {
    console.error("SSR French Data Retrieval Failed:", error);
    return (
      <MainLayout headerOnDark>
        <HomeView homeData={null} />
      </MainLayout>
    );
  }
}
