import MainLayout from 'src/layouts/main';
import Script from 'next/script';
import { cookies } from 'next/headers';
import HomeView from 'src/sections/home/home-view';

// --- Server-Side Metadata Definition ---
export const metadata = {
  title: 'Rents.ma - Le Premier Marché de Location au Maroc',
  description:
    'Le premier marché de location au Maroc. Louez facilement des voitures, scooters, appartements, équipements et services à Marrakech, Agadir, Casablanca et partout au Maroc.',
  keywords:
    'Location Maroc, location voiture Maroc, location scooter Marrakech, location appartement Agadir, marché de location Maroc, location matériel surf, Rents.ma',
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
    locale: 'fr_FR',
    url: 'https://rents.ma/fr',
    siteName: 'Rents.ma',
    title: 'Rents.ma - Le Premier Marché de Location au Maroc',
    description:
      'Trouvez et louez rapidement des voitures, motos, hébergements, équipements et services de qualité partout au Maroc.',
    images: [
      {
        url: 'https://rents.ma/android-chrome-512x512.png',
        width: 512,
        height: 512,
        alt: 'Rents.ma - Le premier marché de location au Maroc',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rents.ma - Le Premier Marché de Location au Maroc',
    description:
      'Découvrez Rents.ma, la plateforme idéale pour louer véhicules, logements et équipements auprès de professionnels et propriétaires vérifiés au Maroc.',
    images: ['https://rents.ma/android-chrome-512x512.png'],
  },
  alternates: {
    canonical: 'https://rents.ma/fr',
    languages: {
      en: 'https://rents.ma/en',
      fr: 'https://rents.ma/fr',
      'x-default': 'https://rents.ma/en',
    },
  },
};

export default async function HomePage() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const homeEndpoint = `${API_URL}/home`;
  const authToken = cookies().get('authToken')?.value;

  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
    },
  };

  // SSR Caching logic based on session identity
  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 600 };
  }

  // --- Schemas Generation (French Locale) ---
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://rents.ma/fr/#website',
    'url': 'https://rents.ma/fr',
    'name': 'Rents.ma',
    'description': 'Le premier marché de location au Maroc',
    'inLanguage': 'fr-FR',
    'potentialAction': {
      '@type': 'SearchAction',
      'target': 'https://rents.ma/fr/search?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://rents.ma/#organization',
    'name': 'Rents.ma',
    'url': 'https://rents.ma',
    'logo': 'https://rents.ma/android-chrome-512x512.png',
    'description': 'La plus grande plateforme de location au Maroc',
    'address': {
      '@type': 'PostalAddress',
      'addressCountry': 'MA',
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'Comment louer un véhicule ou un équipement sur Rents.ma ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Parcourez nos annonces de location au Maroc, comparez les offres et contactez directement les annonceurs vérifiés pour réserver votre véhicule, logement ou matériel.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Quelles sont les villes couvertes par Rents.ma au Maroc ?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Rents.ma couvre les principales villes du Maroc, notamment Marrakech, Agadir, Casablanca, Tanger, Rabat, Essaouira, Taghazout, Fès et bien d’autres.',
        },
      },
    ],
  };

  try {
    const response = await fetch(homeEndpoint, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch home data: ${response.status}`);
    }

    const homeData = await response.json();

    return (
      <MainLayout headerOnDark>
        {/* JSON-LD Schemas */}
        <Script
          type="application/ld+json"
          id="homepage-website-schema"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <Script
          type="application/ld+json"
          id="homepage-org-schema"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <Script
          type="application/ld+json"
          id="homepage-faq-schema"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        {/* Visually Hidden Semantic Heading for Crawler Document Hierarchy */}
        <h1 style={{ display: 'none' }}>
          Rents.ma - Le Premier Marché de Location au Maroc
        </h1>

        <HomeView homeData={homeData} />
      </MainLayout>
    );
  } catch (error) {
    console.error('SSR French Data Retrieval Failed:', error);
    return (
      <MainLayout headerOnDark>
        <Script
          type="application/ld+json"
          id="homepage-website-schema"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <Script
          type="application/ld+json"
          id="homepage-org-schema"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />

        <h1 style={{ display: 'none' }}>
          Rents.ma - Le Premier Marché de Location au Maroc
        </h1>

        <HomeView homeData={null} />
      </MainLayout>
    );
  }
}
