import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ToursListViewCity from 'src/sections/tours-list/tours-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Helper Functions and Constants ---
function generateItemListStructuredData(listingData, city) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  if (!listingData || !listingData.data) return null;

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
          "url": `https://rents.ma/fr/tours/${city}/${url}`
        },
        "url": `https://rents.ma/fr/tours/${city}/${url}`
      }
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": itemList
  };
}

// --- Dynamic Data Fetching Function with Conditional Caching ---
async function getCityToursData(city) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchtour/${city}?page=1`;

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
    console.error('Error fetching city tours listing data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = city === 'morocco' ? 'tout le maroc' : city.charAt(0).toUpperCase() + city.slice(1);

  return {
    title: `Meilleurs Tours à ${displayCity} - Découvrez les Expériences de Voyage sur Rents.ma`,
    description: `Découvrez les meilleurs tours à ${displayCity} sur Rents.ma. Explorez une sélection de circuits de confiance offrant des expériences de voyage exceptionnelles dans tout le Maroc.`,
    keywords: `Tours à ${displayCity}, Excursions à ${displayCity}, Meilleurs tours au Maroc, Expériences de voyage à ${displayCity}, Tours de confiance à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/tours/${city}`,
      title: `Meilleurs Tours à ${displayCity} - Découvrez les Expériences de Voyage sur Rents.ma`,
      description: `Découvrez les meilleurs tours à ${displayCity}. Réservez et explorez une sélection de circuits de confiance sur Rents.ma.`,
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Meilleurs Tours à ${displayCity} - Découvrez les Expériences de Voyage sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Meilleurs Tours à ${displayCity} - Découvrez les Expériences de Voyage sur Rents.ma`,
      description: `Découvrez les meilleurs tours à ${displayCity}. Réservez et explorez une sélection de circuits de confiance sur Rents.ma.`,
      image: '/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/fr/tours/${city}`,
      languages: {
        en: `https://rents.ma/en/tours/${city}`,
        fr: `https://rents.ma/fr/tours/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ToursPageCity({ params }) {
  const { city } = params;
  const displayCity = city === 'morocco' ? 'tout le maroc' : city.charAt(0).toUpperCase() + city.slice(1);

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
        "name": "tours",
        "item": "https://rents.ma/fr/tours"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/fr/tours/${city}`
      },
    ]
  };

  const listingData = await getCityToursData(city);

  // Return a safe error fallback structure down to the presentation layout if server responses disconnect
  if (!listingData) {
    return <ToursListViewCity params={params} listingData={null} />;
  }

  const itemListStructuredData = generateItemListStructuredData(listingData, city);

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="tours-city-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `Meilleurs Tours à ${displayCity} | Rents.ma`,
            url: `https://rents.ma/fr/tours/${city}`,
            description: `Découvrez les meilleurs tours à ${displayCity}. Réservez et explorez des circuits de confiance sur Rents.ma.`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: 'Tours Culturels',
                  url: `https://rents.ma/fr/tours/${city}/culturels`,
                },
              ],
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

      {itemListStructuredData && (
        <Script
          type="application/ld+json"
          id="itemlist-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(itemListStructuredData),
          }}
        />
      )}

      {/* Render Dynamic View */}
      <ToursListViewCity listingData={listingData} params={params} />
    </MainLayout>
  );
}

ToursPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
