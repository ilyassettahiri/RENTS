import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';



import ToursListViewCity from 'src/sections/tours-list/tours-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

function generateItemListStructuredData(listingData, city) {
  // Assuming you have a base URL for images (update if needed)
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  const itemList = listingData.data.map((listing, index) => {
    const {
      title,
      category,
      url,
      picture,
      price,
      currency,
    } = listing.attributes;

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



export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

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
          url: '/favicon/android-chrome-512x512.png',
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
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/fr/tours/${city}`,
      languages: {
        en: `https://rents.ma/en/tours/${city}`,
        ar: `https://rents.ma/ar/tours/${city}`,
        fr: `https://rents.ma/fr/tours/${city}`,
      },
    },
  };
}

export default async function ToursPageCity  ({ params })  {
  const { city } = params;
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  const seoTitle = `Meilleurs Tours à ${displayCity} - Découvrez les Expériences de Voyage sur Rents.ma`;

  const seoDescription = `Découvrez les meilleurs tours à ${displayCity} sur Rents.ma. Explorez des circuits de confiance offrant des expériences de voyage exceptionnelles dans tout le Maroc.`;




  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Accueil",
        "item": "https://rents.ma/fr"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "tours",
        "item": `https://rents.ma/fr/tours`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/fr/tours/${city}`
      },

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchtour/${city}?page=1`;

  const authToken = cookies().get('authToken')?.value;


  try {
    // Fetch job data server-side
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    const listingData = response.data;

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


                <Script
                  type="application/ld+json"
                  id="itemlist-structured-data"
                  dangerouslySetInnerHTML={{
                    __html: JSON.stringify(itemListStructuredData),
                  }}
                />



            {/* Render Restaurants Content */}
            <ToursListViewCity listingData={listingData} params={params} seoDescription={seoDescription} seoTitle={seoTitle} />
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <ToursListViewCity params={params} listingData={null} />;
  }

};

ToursPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};

