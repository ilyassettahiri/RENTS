import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import ServicesListViewCity from 'src/sections/services-list/services-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// --- Helper Functions and Constants ---
function formatCityName(city) {
  if (!city) return '';
  if (city.toLowerCase() === 'morocco') return 'Morocco';
  return city.charAt(0).toUpperCase() + city.slice(1);
}

function generateItemListStructuredData(listingData, city) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  if (!listingData?.data || !Array.isArray(listingData.data)) {
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "itemListElement": []
    };
  }

  const itemList = listingData.data.map((listing, index) => {
    const attributes = listing?.attributes || {};
    const { title, url, picture, price } = attributes;

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title || "Professional Service",
        "image": picture ? imageBaseUrl + picture : null,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "MAD",
          "price": price || "0",
          "availability": "https://schema.org/InStock",
          "url": `https://rents.ma/en/services/${city}/${url || ''}`
        },
        "url": `https://rents.ma/en/services/${city}/${url || ''}`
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
async function getServicesData(city) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchservice/${city}?page=1`;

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
    console.error('Error fetching listing data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);

  return {
    title: `Hire Professional Services in ${displayCity} - Trusted Providers on Rents.ma`,
    description: `Find skilled professionals for hire in ${displayCity} on Rents.ma. Connect with trustworthy providers offering a wide range of services to meet your needs. Explore the best options in ${displayCity} today!`,
    keywords: `Professional services in ${displayCity}, Hire skilled professionals in ${displayCity}, ${displayCity} service providers, Reliable services in ${displayCity}, Services in ${displayCity} on Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/services/${city}`,
      title: `Hire Professional Services in ${displayCity} - Trusted Providers on Rents.ma`,
      description: `Find reliable and skilled professionals offering services in ${displayCity}. Discover the best service providers on Rents.ma.`,
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `Hire Professional Services in ${displayCity} - Trusted Providers on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Hire Professional Services in ${displayCity} - Trusted Providers on Rents.ma`,
      description: `Find reliable and skilled professionals offering services in ${displayCity}. Discover the best service providers on Rents.ma.`,
      image: '/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/en/services/${city}`,
      languages: {
        en: `https://rents.ma/en/services/${city}`,
        fr: `https://rents.ma/fr/services/${city}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ServicesPageCity({ params }) {
  const { city } = params;
  const displayCity = formatCityName(city);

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
        "name": "services",
        "item": `https://rents.ma/en/services`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/en/services/${city}`
      },
    ]
  };

  const listingData = await getServicesData(city);

  // Error handling gracefully falls back to empty state view without breaking layout shells
  if (!listingData) {
    return <ServicesListViewCity params={params} listingData={null} />;
  }

  const itemListStructuredData = generateItemListStructuredData(listingData, city);

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="services-city-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `Professional Services in ${displayCity} | Rents.ma`,
            url: `https://rents.ma/en/services/${city}`,
            description: `Explore trusted professional services in ${displayCity}. Connect with skilled providers for your needs.`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: 'Home Maintenance Services',
                  url: `https://rents.ma/en/services/${city}/nettoyage`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: 'Car Repair Services',
                  url: `https://rents.ma/en/services/${city}/car-repair`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: 'Traiteur Services',
                  url: `https://rents.ma/en/services/${city}/traiteur`,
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

      <Script
        type="application/ld+json"
        id="itemlist-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itemListStructuredData),
        }}
      />

      {/* Render Services-Specific Content */}
      <ServicesListViewCity listingData={listingData} params={params} />
    </MainLayout>
  );
}

ServicesPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
