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

export async function generateMetadata({ params }) {
  const { category, type, city, url } = params;
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/listings/${category}/${url}`;
  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image
  let listingTitle = `Best ${category} for Rent in ${displayCity} - ${category} Available`; // Default title
  let listingDescription = `Discover this exclusive ${category} (${category}) for rent in ${displayCity}. Explore details, pricing, and connect with trusted providers on RENTS.ma.`; // Default description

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
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription; // First 300 characters

    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${listingData?.data?.attributes?.picture || '/favicon/android-chrome-512x512.png'}`;
  } catch (error) {
    console.error('Error fetching listing data for metadata:', error);
  }


  return {

    title: `${listingTitle} |${category} rental`,
    description: `${listingDescription}`,

    keywords: `${category} rentals in ${displayCity}, ${displayCity} ${category} for rent, Best ${category} in ${displayCity}, Trusted ${category} providers in ${displayCity}`,
    openGraph: {
      type: 'article',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}/${category}/${type}/${url}`,
      title: `${listingTitle} | ${category} rental `,
      description: `${listingDescription}`,
      images: [
        {
          url: listingPicture, // Replace with listing-specific or generic image
          width: 1200,
          height: 630,
          alt: `Best ${category} for Rent in ${displayCity} - ${category} rental`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${listingTitle} | ${category} rental`,
      description: `${listingDescription}`,
      image: listingPicture, // Replace with listing-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}/${category}/${type}/${url}`,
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
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;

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

    const seoDescription = `Looking for the perfect ${category} for rent in ${displayCity}?
    Discover premium options like "${listingTitle}" available exclusively on RENTS.ma,
    the best platform to rent ${category} in ${displayCity}. Whether you're seeking quality,
    affordability, or reliability, RENTS.ma offers a wide range of trusted listings for ${category} rentals.
    Compare prices, explore unique deals, and find the ideal rental to match your needs.
    Contact the seller directly via phone for immediate assistance or use the secure chat feature
    to inquire about availability and reserve your rental with ease.`;



    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://rents.ma/en"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": city,
          "item": `https://rents.ma/en/${city}`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": category,
          "item": `https://rents.ma/en/${city}/${category}`
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": type,
          "item": `https://rents.ma/en/${city}/${category}/${type}`
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/en/${city}/${category}/${type}/${url}`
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
                "url": `https://rents.ma/en/${city}/${category}/${type}/${url}`,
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
        <ListingView params={params} listingData={listingData}  seoDescription={seoDescription}/>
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
