import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import HomeViewCity from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

const categories = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'car', label: 'Car' },
  { value: 'motorcycle', label: 'Motorcycle' },
  { value: 'surf', label: 'Surf' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'bicycle', label: 'Bicycle' },
  { value: 'villa', label: 'Villa' },
  { value: 'boat', label: 'Boat' },
  { value: 'airport-taxi', label: 'Airport Taxi' },
  { value: 'riad', label: 'Riad' },
  { value: 'scooter', label: 'Scooter' },
  { value: 'caravan', label: 'Caravan' },
];

const generateListItems = (categoriesList, city) =>
  categoriesList.map((category, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": `Locations de ${category.label} à ${city}`,
    "url": `https://rents.ma/fr/${city}/${category.value}-rentals`,
  }));

export async function generateMetadata({ params }) {
  const { city } = params;

  return {
    title: `Explorez les locations à ${city} - Voitures, équipements et plus | Rents.ma`,
    description: `Découvrez les meilleures options de location à ${city} avec Rents.ma. Louez des véhicules, outils, électroniques, et plus auprès de fournisseurs de confiance.`,
    keywords: `Locations à ${city}, Locations de voitures à ${city}, Locations d’équipements à ${city}, Outils à louer à ${city}, Électroniques à louer à ${city}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}`,
      title: `Explorez les locations à ${city} - Voitures, équipements et plus | Rents.ma`,
      description: `Découvrez les meilleures options de location à ${city} avec Rents.ma. Louez des véhicules, outils, électroniques, et plus auprès de fournisseurs de confiance.`,
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Explorez les locations à ${city} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Explorez les locations à ${city} - Voitures, équipements et plus | Rents.ma`,
      description: `Découvrez les meilleures options de location à ${city} avec Rents.ma. Louez des véhicules, outils, électroniques, et plus auprès de fournisseurs de confiance.`,
      image: '/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/fr/${city}`,
      languages: {
        en: `https://rents.ma/en/${city}`,
        fr: `https://rents.ma/fr/${city}`,
      },
    },
  };
}

export default async function HomeCityPage({ params }) {
  const { city } = params;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "accueil", "item": "https://rents.ma/fr" },
      { "@type": "ListItem", "position": 2, "name": city, "item": `https://rents.ma/fr/${city}` },
    ]
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}?page=1`;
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
      throw new Error(`Failed to fetch city resource: ${response.status}`);
    }

    const listingData = await response.json();

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": `Combien coûtent les locations à ${city} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Les tarifs à ${city} varient selon la catégorie : voitures dès 200 MAD/jour, scooters dès 100 MAD/jour, appartements dès 300 MAD/nuit.`
          }
        },
        {
          "@type": "Question",
          "name": `Quels documents pour louer à ${city} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Une pièce d’identité et un permis de conduire pour les véhicules ; pièce d’identité et dépôt pour les logements.`
          }
        },
        {
          "@type": "Question",
          "name": `Où récupérer ma location à ${city} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Lieux de retrait selon le prestataire : centre-ville, aéroport ou livraison à votre hébergement.`
          }
        }
      ]
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="city-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              "@id": `https://rents.ma/fr/${city}/#webpage`,
              name: `Locations à ${city} | Rents.ma`,
              url: `https://rents.ma/fr/${city}`,
              description: `Trouvez des voitures, outils, électroniques, et plus à louer à ${city}. Fournisseurs de confiance sur Rents.ma.`,
              mainEntity: {
                "@type": "ItemList",
                itemListElement: generateListItems(categories, city),
              },
            }),
          }}
        />

        <Script id="breadcrumb-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
        <Script id="faq-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

        {/* Clean semantic outline rendering for engines */}
        <h1 style={{ display: 'none' }}>{`Locations à ${city} | Voitures, Appartements, Équipements & Plus`}</h1>

        <HomeViewCity listingData={listingData} params={params} />
      </MainLayout>
    );

  } catch (error) {
    console.error('Error fetching Listing data:', error);
    return (
      <MainLayout headerOnDark headerColor="white">
        <HomeViewCity params={params} listingData={null} />
      </MainLayout>
    );
  }
}

HomeCityPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
