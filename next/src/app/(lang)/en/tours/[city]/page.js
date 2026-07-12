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
          "url": `https://rents.ma/en/tours/${city}/${url}`
        },
        "url": `https://rents.ma/en/tours/${city}/${url}`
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
  const displayCity = city === 'morocco' ? 'Morocco' : city.charAt(0).toUpperCase() + city.slice(1);

  return {
    title: `Best Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
    description: `Discover the best tours in ${displayCity} on Rents.ma. Find exciting travel experiences, local adventures, and top-rated excursions. Book your next journey with trusted listings today!`,
    keywords: `Best tours in ${displayCity}, Exciting tours in ${displayCity}, Local adventures in ${displayCity}, Top-rated tours in ${displayCity}, Trusted tours on Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/tours/${city}`,
      title: `Best Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
      description: `Explore the finest travel experiences in ${displayCity}. Discover top-rated tours and book your next journey with trusted listings on Rents.ma.`,
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Best Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Best Tours in ${displayCity} - Explore Top Travel Experiences on Rents.ma`,
      description: `Explore the finest travel experiences in ${displayCity}. Discover top-rated tours and book your next journey with trusted listings on Rents.ma.`,
      image: '/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/en/tours/${city}`,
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
  const displayCity = city === 'morocco' ? 'Morocco' : city.charAt(0).toUpperCase() + city.slice(1);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "home",
        "item": "https://rents.ma/en"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Tours",
        "item": `https://rents.ma/en/tours`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/en/tours/${city}`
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
            name: `Best Tours in ${displayCity} | Rents.ma`,
            url: `https://rents.ma/en/tours/${city}`,
            description: `Discover the best tours in ${displayCity}. Explore exciting travel experiences and local adventures on Rents.ma.`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: 'cultural-tours',
                  url: `https://rents.ma/en/tours/${city}/cultural-tours`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: 'Adventure Tours',
                  url: `https://rents.ma/en/tours/${city}/adventure-tours`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: 'Local Excursions',
                  url: `https://rents.ma/en/tours/${city}/local-excursions`,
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
