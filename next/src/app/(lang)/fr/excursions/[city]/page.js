import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ExcursionsListViewCity from 'src/sections/excursions-list/excursions-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Structured Data Generators ---
function generateItemListStructuredData(listingData, city) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  if (!listingData?.data || !Array.isArray(listingData.data)) {
    return null;
  }

  const itemList = listingData.data.map((listing, index) => {
    const { title, url, picture, price } = listing.attributes || {};

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title || "Excursion",
        "image": picture ? imageBaseUrl + picture : null,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "MAD",
          "price": price || "0",
          "availability": "https://schema.org/InStock",
          "url": `https://rents.ma/fr/excursions/${city}/${url || ''}`
        },
        "url": `https://rents.ma/fr/excursions/${city}/${url || ''}`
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
  const displayCity = city === 'morocco' ? 'tout le Maroc' : city;

  return {
    title: `Réserver des Excursions et Visites Guidées à ${displayCity} | Rents.ma`,
    description: `Découvrez et réservez les meilleures excursions, sorties à la journée et circuits en plein air à ${displayCity}. Trouvez des guides locaux de confiance sur Rents.ma.`,
    keywords: `Excursions à ${displayCity}, Réserver des excursions ${displayCity}, Visites guidées ${displayCity}, Circuits touristiques ${displayCity}, Guide local ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/excursions/${city}`,
      title: `Réserver des Excursions et Visites Guidées à ${displayCity} | Rents.ma`,
      description: `Trouvez des sorties uniques et des guides touristiques qualifiés à ${displayCity}. Explorez les meilleures options d'activités sur Rents.ma.`,
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Excursions et Visites Guidées à ${displayCity} | Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Réserver des Excursions et Visites Guidées à ${displayCity} | Rents.ma`,
      description: `Trouvez des sorties uniques et des guides touristiques qualifiés à ${displayCity}.`,
      image: '/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/fr/excursions/${city}`,
      languages: {
        en: `https://rents.ma/en/excursions/${city}`,
        fr: `https://rents.ma/fr/excursions/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ExcursionsPageCity({ params }) {
  const { city } = params;
  const displayCity = city === 'morocco' ? 'tout le Maroc' : city;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "accueil", "item": "https://rents.ma/fr" },
      { "@type": "ListItem", "position": 2, "name": "excursions", "item": "https://rents.ma/fr/excursions" },
      { "@type": "ListItem", "position": 3, "name": displayCity, "item": `https://rents.ma/fr/excursions/${city}` },
    ]
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchexcursion/${city}?page=1`;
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

  // Switch context strategies based on session lifecycle
  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const res = await fetch(listingEndpoint, fetchOptions);

    if (!res.ok) {
      throw new Error(`Failed to fetch data: ${res.status}`);
    }

    const listingData = await res.json();
    const itemListStructuredData = generateItemListStructuredData(listingData, city);

    return (
      <MainLayout headerOnDark headerColor="white">
        {/* Page Context Structured Data */}
        <Script
          type="application/ld+json"
          id="excursions-city-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              "name": `Excursions et Visites Guidées à ${displayCity} | Rents.ma`,
              "url": `https://rents.ma/fr/excursions/${city}`,
              "description": `Explorez les circuits touristiques locaux et les excursions à travers ${displayCity}. Planifiez vos activités directement avec les professionnels du secteur.`,
              "mainEntity": itemListStructuredData || {},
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

        {itemListStructuredData && (
          <Script
            type="application/ld+json"
            id="itemlist-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(itemListStructuredData),
            }}
          />
        )}

        <ExcursionsListViewCity listingData={listingData} params={params} />
      </MainLayout>
    );
  } catch (error) {
    console.error('Error fetching Listing data:', error);

    // Fall back to clean default empty layouts on request failures
    return (
      <MainLayout headerOnDark headerColor="white">
        <ExcursionsListViewCity params={params} listingData={null} />
      </MainLayout>
    );
  }
}

ExcursionsPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
