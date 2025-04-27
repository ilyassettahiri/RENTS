import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';



import ActivitiesListViewCity from 'src/sections/activities-list/activities-list-view-city';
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



export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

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
          url: '/favicon/android-chrome-512x512.png',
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
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/fr/activities/${city}`,
      languages: {
        en: `https://rents.ma/en/activities/${city}`,
        ar: `https://rents.ma/ar/activities/${city}`,
        fr: `https://rents.ma/fr/activities/${city}`,
      },
    },
  };
}

export default async function ActivitiesPageCity  ({ params })  {
  const { city } = params;
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  const seoTitle = `Meilleures Activités à ${displayCity} - Découvrez les Activités sur Rents.ma`;
  const seoDescription = `Découvrez les meilleures activités à ${displayCity} sur Rents.ma. Explorez des établissements de confiance offrant des expériences exceptionnelles dans tout le Maroc.`;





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
        "name": "Activités",
        "item": `https://rents.ma/fr/activities`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/fr/activities/${city}`
      },

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchactivitie/${city}?page=1`;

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
                      {
                        "@type": "ListItem",
                        position: 1,
                        name: 'Restaurants de Cuisine Marocaine',
                        url: `https://rents.ma/fr/activities/${city}/marocaine`,
                      },
                      {
                        "@type": "ListItem",
                        position: 2,
                        name: 'Restaurants de Cuisine Internationale',
                        url: `https://rents.ma/fr/activities/${city}/internationale`,
                      },
                      {
                        "@type": "ListItem",
                        position: 3,
                        name: 'Restaurants Gastronomiques',
                        url: `https://rents.ma/fr/activities/${city}/gastronomique`,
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
            <ActivitiesListViewCity listingData={listingData} params={params} seoDescription={seoDescription} seoTitle={seoTitle} />
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <ActivitiesListViewCity params={params} listingData={null} />;
  }

};

ActivitiesPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};

