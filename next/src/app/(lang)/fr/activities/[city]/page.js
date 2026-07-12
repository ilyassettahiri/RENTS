import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ActivitiesListViewCity from 'src/sections/activities-list/activities-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Helper Functions ---
function generateItemListStructuredData(listingData, city) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';
  if (!listingData?.data) return null;

  const itemList = listingData.data.map((listing, index) => {
    const { title, url, picture, price } = listing.attributes;

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title,
        "image": picture ? imageBaseUrl + picture : null,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "MAD",
          "price": price,
          "availability": "https://schema.org/InStock",
          "url": `https://rents.ma/fr/activities/${city}/${url}`
        },
        "url": `https://rents.ma/fr/activities/${city}/${url}`
      }
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": itemList
  };
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

  return {
    title: `Meilleures Activités à ${displayCity} - Découvrez les Activités sur Rents.ma`,
    description: `Découvrez les meilleures activités à ${displayCity} sur Rents.ma. Explorez une sélection d'activités de confiance offrant des expériences exceptionnelles dans tout le Maroc.`,
    keywords: `Activités à ${displayCity}, Loisirs à ${displayCity}, Meilleures activités au Maroc, Activités locales à ${displayCity}, Activités de confiance à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/activities/${city}`,
      title: `Meilleures Activités à ${displayCity} - Découvrez les Activités sur Rents.ma`,
      description: `Découvrez les meilleures activités à ${displayCity}. Réservez et explorez une sélection d'activités de confiance sur Rents.ma.`,
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Meilleures Activités à ${displayCity} - Découvrez les Activités sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Meilleures Activités à ${displayCity} - Découvrez les Activités sur Rents.ma`,
      description: `Découvrez les meilleures activités à ${displayCity}. Réservez et explorez une sélection d'activités de confiance sur Rents.ma.`,
      image: '/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/fr/activities/${city}`,
      languages: {
        en: `https://rents.ma/en/activities/${city}`,
        fr: `https://rents.ma/fr/activities/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ActivitiesPageCity({ params }) {
  const { city } = params;
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "accueil", "item": "https://rents.ma/fr" },
      { "@type": "ListItem", "position": 2, "name": "Activités", "item": "https://rents.ma/fr/activities" },
      { "@type": "ListItem", "position": 3, "name": displayCity, "item": `https://rents.ma/fr/activities/${city}` },
    ]
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchactivitie/${city}?page=1`;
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
      throw new Error(`Failed to fetch activities data: ${response.status}`);
    }

    const listingData = await response.json();
    const itemListStructuredData = generateItemListStructuredData(listingData, city);

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="activities-city-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: `Meilleures Activités à ${displayCity} | Rents.ma`,
              url: `https://rents.ma/fr/activities/${city}`,
              description: `Découvrez les meilleures activités à ${displayCity}. Réservez et explorez des établissements de confiance sur Rents.ma.`,
              mainEntity: {
                "@type": "ItemList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: 'Activités de Cuisine Marocaine', url: `https://rents.ma/fr/activities/${city}/marocaine` },
                  { "@type": "ListItem", position: 2, name: 'Activités de Cuisine Internationale', url: `https://rents.ma/fr/activities/${city}/internationale` },
                  { "@type": "ListItem", position: 3, name: 'Activités Gastronomiques', url: `https://rents.ma/fr/activities/${city}/gastronomique` },
                ],
              },
            }),
          }}
        />

        <Script id="breadcrumb-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

        {itemListStructuredData && (
          <Script id="itemlist-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }} />
        )}

        {/* Semantic outline support for indexing platforms */}
        <h1 style={{ display: 'none' }}>{`Meilleures Activités à ${displayCity} | Loisirs de Confiance`}</h1>

        <ActivitiesListViewCity listingData={listingData} params={params} />
      </MainLayout>
    );

  } catch (error) {
    console.error('Error fetching Listing data:', error);
    return (
      <MainLayout headerOnDark headerColor="white">
        <ActivitiesListViewCity params={params} listingData={null} />
      </MainLayout>
    );
  }
}

ActivitiesPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
