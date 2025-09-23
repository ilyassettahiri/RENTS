import MainLayout from 'src/layouts/main';

import { notFound } from 'next/navigation';


import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import RestaurantPageView from 'src/sections/restaurant-page/restaurant-page-view';
import PropTypes from 'prop-types';

// ----------------------------------------------------------------------
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '');
}



async function getListingData(url) {

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/restaurants/${url}`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const res = await fetch(listingEndpoint, {
      method: 'GET',
      headers,
      next: { revalidate: 3600 }, // Caches the data for 1 hour
    });

    if (!res.ok) {
      // Returning null will trigger notFound() in the calling functions
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Failed to fetch listing data:', error);
    return null;
  }
}


export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

     const listingData = await getListingData(url);


  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Meilleurs Restaurants ${type} à ${displayCity} - Expérience Culinaire Exceptionnelle sur Rents.ma`;
  let listingDescription = `Découvrez les meilleurs restaurants ${type} à ${displayCity}. Connectez-vous avec des établissements culinaires de confiance sur Rents.ma pour une expérience gastronomique inoubliable.`;




    listingTitle = listingData?.data?.attributes?.title || listingTitle;
    const rawDescription = listingData?.data?.attributes?.description || '';
    const plainDescription = stripHtmlTags(rawDescription);
    listingDescription = plainDescription.substring(0, 140).trim() || listingDescription;

    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${listingData?.data?.attributes?.picture || '/android-chrome-512x512.png'}`;


  return {
    title: `${listingTitle}`,
    description: `${listingDescription}`,
    keywords: `Restaurants ${type} à ${displayCity}, Cuisine ${type} à ${displayCity}, Meilleurs restaurants au Maroc, Gastronomie ${type} à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/restaurants/${city}/${type}/${url}`,
      title: `${listingTitle}`,
      description: `${listingDescription}`,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: `Découvrez la Cuisine ${type} à ${displayCity} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${listingTitle}`,
      description: `${listingDescription}`,
      image: listingPicture,
    },
    alternates: {
      canonical: `https://rents.ma/fr/restaurants/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/restaurants/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/restaurants/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/restaurants/${city}/${type}/${url}`,
      },
    },
  };
}

export default async function RestaurantPage({ params }) {

  const { city, type, url } = params;

  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

   const serviceData = await getListingData(url);

      if (!serviceData || !serviceData.data) {
        notFound();
      }

    const listingTitle = serviceData?.data?.attributes?.title;
    const seoDescription = `Découvrez les meilleurs restaurants ${type} à ${displayCity} sur Rents.ma. Profitez d'une expérience culinaire exceptionnelle avec des établissements de confiance.`;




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
          "name": "restaurants",
          "item": `https://rents.ma/fr/restaurants`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": displayCity,
          "item": `https://rents.ma/fr/restaurants/${city}`
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": type,
          "item": `https://rents.ma/fr/restaurants/${city}/${type}`
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/fr/restaurants/${city}/${type}/${url}`
        }
      ]
    };



    return (
      <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
        <Script
          type="application/ld+json"
          id="service-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Restaurant",
              name: `${type} à ${displayCity}`,
              description: `Découvrez les meilleurs restaurants ${type} à ${displayCity} sur Rents.ma.`,
              provider: {
                "@type": "Organization",
                name: "RENTS.ma",
                url: "https://rents.ma",
              },
              areaServed: city,
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `https://rents.ma/fr/restaurants/${city}/${type}/${url}`,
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



          {/* LocalBusiness Structured Data */}
          <Script
            type="application/ld+json"
            id="local-business-schema"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "LocalBusiness",
                "name": serviceData?.data?.attributes?.seller?.name || "RENTS.ma",
                "address": {
                  "@type": "PostalAddress",
                  "streetAddress": serviceData?.data?.attributes?.address || "No Address Provided",
                  "addressLocality": serviceData?.data?.attributes?.city || city,
                  // If you have a region property, replace the value below accordingly.
                  "addressRegion": serviceData?.data?.attributes?.city || "",
                  "postalCode": serviceData?.data?.attributes?.zip || "No Postal Code",
                  "addressCountry": serviceData?.data?.attributes?.country || "MA"
                },
                "url": `https://rents.ma/fr/restaurants/${city}/${type}/${url}`,
                "telephone": serviceData?.data?.attributes?.phone ? `+212${serviceData?.data?.attributes?.phone}` : ""
              })
            }}
          />





        <RestaurantPageView params={params} serviceData={serviceData} />
      </MainLayout>
    );

}

RestaurantPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
