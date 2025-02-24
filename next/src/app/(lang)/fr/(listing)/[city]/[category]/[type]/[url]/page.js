import MainLayout from 'src/layouts/main';


import axios from 'axios';

import Script from 'next/script';
import { cookies } from 'next/headers';

import ListingView from 'src/sections/listing-page/listing-view';
import PropTypes from 'prop-types';

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}


const categoryTranslationsAr = {
  activities: 'Activités',
  apartments: 'Appartements',
  cars: 'Voitures',
  motorcycles: 'Motos',
  surf: 'Surf',
  transportation: 'Transport',
  offices: 'Bureaux',
  engins: 'Engins',
  bicycles: 'Vélos',
  villas: 'Villas',
  boats: 'Bateaux',
  'airport-taxis': 'Taxis aéroport',
  riads: 'Riads',
  scooters: 'Scooters',
  diving: 'Plongée',
  trucks: 'Camions',
  caravans: 'Caravanes',
  clothes: 'Vêtements',
  drones: 'Drones',
  eclairage: 'Éclairage',
  'electrical-tools': 'Outils électriques',
  football: 'Football',
  tennis: 'Tennis',
  furniture: 'Mobilier',
  gaming: 'Jeux vidéo',
  golf: 'Golf',
  'home-appliances': 'Appareils électroménagers',
  jewelry: 'Bijoux',
  ladders: 'Échelles',
  lighting: 'Éclairage',
  books: 'Livres',
  shops: 'Boutiques',
  houses: 'Maisons',
  'mechanical-tools': 'Outils mécaniques',
  restaurants: 'Restaurants',
  boxing: 'Boxe',
  cameras: 'Appareils photo',
  tents: 'Tentes',
  lands: 'Terrains',
  audio: 'Audio',
  tablets: 'Tablettes',
  laptops: 'Ordinateurs portables',
  'sound-systems': 'Systèmes audio',
  routers: 'Routeurs',
  chargers: 'Chargeurs',
  gym: 'Salle de sport',
  musical: 'Musique',
  photography: 'Photographie',
  'power-tools': 'Outils électriques',
  'pressure-washers': 'Nettoyeurs haute pression',
  printers: 'Imprimantes',
  hunting: 'Chasse',
  billiard: 'Billard',
};

const translateCategoryToAr = (category) => categoryTranslationsAr[category] || category;



export async function generateMetadata({ params }) {
  const { category, type, city, url } = params;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation

  const displayCity = city === 'all-cities' ? 'Tout le Maroc' : city;


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/listings/${category}/${url}`;
  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image
  let listingTitle = `Best ${translatedCategory} for Rent in ${displayCity} - ${translatedCategory} Available`; // Default title
  let listingDescription = `Discover this exclusive ${translatedCategory} (${translatedCategory}) for rent in ${displayCity}. Explore details, pricing, and connect with trusted providers on RENTS.ma.`; // Default description

  try {
    // Fetch the listing data
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    const listingData = response.data;
    listingTitle = listingData?.data?.attributes?.title || listingTitle;
    const rawDescription = listingData?.data?.attributes?.description || '';
    const plainDescription = stripHtmlTags(rawDescription); // Remove HTML tags
    listingDescription = plainDescription.substring(0, 120).trim() || listingDescription; // First 300 characters

    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${listingData?.data?.attributes?.picture || '/favicon/android-chrome-512x512.png'}`;
  } catch (error) {
    console.error('Error fetching listing data for metadata:', error);
  }



  return {

    title: `${listingTitle} | Location de ${translatedCategory}`,
    description: `Location de ${translatedCategory} à ${displayCity}, ${listingDescription}`,

    keywords: `${translatedCategory} à louer à ${displayCity}, ${displayCity} ${translatedCategory} en location, Meilleur ${translatedCategory} à ${displayCity}, Fournisseurs fiables de ${translatedCategory} à ${displayCity}`,
    openGraph: {
      type: 'article',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,

      title: `${listingTitle} | Location de ${translatedCategory} à ${displayCity}`,
      description: `Location de ${translatedCategory} à ${displayCity}, ${listingDescription}`,
      images: [
        {
          url: listingPicture, // Replace with listing-specific or generic image
          width: 1200,
          height: 630,
          alt: `Meilleur ${translatedCategory} à louer à ${displayCity} - ${translatedCategory}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | Location de ${translatedCategory} à ${displayCity}`,
      description: `Location de ${translatedCategory} à ${displayCity}, ${listingDescription}`,

      image: listingPicture, // Replace with listing-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}/${type}/${url}`,
        ar: `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
        fr: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
      },
    },
  };
}






export default async function ListingPage({ params }) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/listings/${params.category}/${params.url}`;
  const { city, category, type, url } = params;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const displayCity = city === 'all-cities' ? 'Tout le Maroc' : city;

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
    const attributes = listingData?.data?.attributes || {};

    // Extract the necessary fields from the API response
    const listingTitle = attributes.title || '';
    const price = attributes.price || '';
    const description = attributes.description || '';
    const picture = attributes.picture || '/favicon/android-chrome-512x512.png';
    // Use the listing's end date (if available) as the price validity date
    const priceValidUntil = attributes.enddate || '2025-12-31';
    const aggregateRatingValue = '4.9';
    const reviewCount = '1778';
    // Ensure reviews are available; default to an empty array if not provided
    const reviewsArray = attributes.reviewslistings || [];

    // Map each review from the API to a JSON-LD compliant review object
    const reviewObjects = reviewsArray.map((review) => ({
      "@type": "Review",
      "author": review.name,
      "datePublished": review.created_at,
      "reviewBody": review.message,
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": review.rating,
        "bestRating": "5",
        "worstRating": "0",
      },
    }));

    const seoDescription =`Vous recherchez le ${translatedCategory} parfait à louer à ${displayCity} ?
    Découvrez des options premium comme "${listingTitle}" disponibles exclusivement sur RENTS.ma,
    la meilleure plateforme pour louer un ${translatedCategory} à ${displayCity}. Que vous recherchiez la qualité,
    l'accessibilité ou la fiabilité, RENTS.ma propose une large gamme d'annonces de confiance pour la location de ${translatedCategory}.
    Comparez les prix, explorez des offres uniques et trouvez la location idéale pour répondre à vos besoins.
    Contactez directement le vendeur par téléphone pour une assistance immédiate ou utilisez la fonction de chat sécurisé
    pour vous renseigner sur la disponibilité et réserver votre location en toute simplicité.`;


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
          "name": displayCity,
          "item": `https://rents.ma/fr/${city}`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": translatedCategory,
          "item": `https://rents.ma/fr/${city}/${category}`
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": type,
          "item": `https://rents.ma/fr/${city}/${category}/${type}`
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/fr/${city}/${category}/${type}/${url}`
        }
      ]
    };


    return (
      <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="listing-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              "name": listingTitle,
              "image": `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${picture}`,
              "description": stripHtmlTags(description),
              "sku": listingData.data.id, // Use your product's ID here
              "brand": {
                "@type": "Brand",
                "name": "RENTS.ma",
              },
              "offers": {
                "@type": "Offer",
                "url": `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
                "priceCurrency": "MAD",
                "price": price,
                "priceValidUntil": priceValidUntil,
                "availability": "http://schema.org/InStock",


                "hasMerchantReturnPolicy": {
                  "@type": "MerchantReturnPolicy",
                  "url": "https://rents.ma/privacy-policy"
                },
                // Added Shipping Details with address taken from attributes
                "shippingDetails": {
                  "@type": "OfferShippingDetails",
                  "shippingDestination": {
                    "@type": "DefinedRegion",
                    "addressLocality": attributes.city || "",
                    "addressCountry": attributes.country || "",
                    "postalCode": attributes.zip || ""
                  }
                }

              },
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": aggregateRatingValue,
                "reviewCount": reviewCount,
              },
              "review": reviewObjects,
            }),
          }}
        />


        {/* Breadcrumb Structured Data */}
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
                "name": attributes.seller?.name || "RENTS.ma",
                "address": {
                  "@type": "PostalAddress",
                  "streetAddress": attributes.address || "No Address Provided",
                  "addressLocality": attributes.city || city,
                  // If you have a region property, replace the value below accordingly.
                  "addressRegion": attributes.city || "",
                  "postalCode": attributes.zip || "No Postal Code",
                  "addressCountry": attributes.country || "MA"
                },
                "url": `https://rents.ma/en/${city}/${category}/${type}/${url}`,
                "telephone": attributes.phone ? `+212${attributes.phone}` : ""
              })
            }}
          />





        {/* Render Listing Content */}
        <ListingView params={params} listingData={listingData} seoDescription={seoDescription}/>
      </MainLayout>
    );


  } catch (error) {
    console.error('Error fetching Listing data:', error);


    return <ListingView params={params} listingData={null} />;
  }
}




ListingPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,


  }).isRequired,
};
