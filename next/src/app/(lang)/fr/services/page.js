import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ServicesView from 'src/sections/services-list/services-list-view';
import Script from 'next/script';

// --- Helper Functions and Constants ---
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

const generateCityJobsListItems = (cities) =>
  cities.map((city, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `Services à ${city.name}`,
    url: `https://rents.ma/fr/services/${city.url}`,
  }));

// --- Server-Side Metadata Config ---
export const metadata = {
  title: 'Services au Maroc - Prestataires de Confiance sur Rents.ma',
  description:
    'Découvrez une large gamme de services professionnels au Maroc sur Rents.ma. De l’entretien de la maison aux soins personnels, connectez-vous avec des prestataires fiables pour répondre à vos besoins.',
  keywords: 'Services professionnels au Maroc, Services d’entretien de maison, Services de soins personnels, Prestataires de confiance au Maroc, Services sur Rents.ma',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr/services',
    title: 'Services au Maroc - Prestataires de Confiance sur Rents.ma',
    description:
      'Explorez des services professionnels fiables au Maroc. Connectez-vous avec des prestataires de confiance pour l’entretien de la maison, les soins personnels, et plus encore.',
    images: [
      {
        url: '/android-chrome-512x512.png',
        width: 1200,
        height: 630,
        alt: 'Services au Maroc - Prestataires de Confiance sur Rents.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Services au Maroc - Prestataires de Confiance sur Rents.ma',
    description:
      'Découvrez des services professionnels au Maroc. Connectez-vous avec des prestataires fiables pour l’entretien de la maison, les soins personnels, et plus encore.',
    image: '/android-chrome-512x512.png',
  },
  alternates: {
    canonical: 'https://rents.ma/fr/services',
    languages: {
      en: 'https://rents.ma/en/services',
      fr: 'https://rents.ma/fr/services',
    },
  },
};

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getGeneralServicesData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/service/search?page=1`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
    },
  };

  // Condition caching execution state based on identity profile context
  if (authToken) {
    // Authenticated users bypass local framework cache definitions entirely
    fetchOptions.cache = 'no-store';
  } else {
    // Unauthenticated traffic is safely retained on 10-minute intervals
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
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "accueil",
        "item": "https://rents.ma/fr"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "services",
        "item": 'https://rents.ma/fr/services'
      },
    ]
  };

  const listingData = await getGeneralServicesData();

  // Handle errors gracefully by falling back to component empty boundary states without fatal runtime crashes
  if (!listingData) {
    return <ServicesView listingData={null} />;
  }

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="services-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: 'Services au Maroc | Rents.ma',
            url: 'https://rents.ma/fr/services',
            description:
              'Découvrez des services professionnels fiables au Maroc. Connectez-vous avec des prestataires pour l’entretien de la maison, les soins personnels, et plus encore.',
            mainEntity: {
              "@type": "ItemList",
              itemListElement: generateCityJobsListItems(topCitiesInMorocco),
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

      {/* Render Services Content */}
      <ServicesView listingData={listingData} />
    </MainLayout>
  );
}
