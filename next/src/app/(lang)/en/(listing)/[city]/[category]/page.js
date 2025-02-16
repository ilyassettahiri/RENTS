import MainLayout from 'src/layouts/main';



import axios from 'axios';

import { cookies } from 'next/headers';


import HomeViewCategory from 'src/sections/home/home-view-category';
import PropTypes from 'prop-types';
import Script from 'next/script';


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
      description,
      currency,
    } = listing.attributes;

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title,
        "description": description,
        "image": picture ? imageBaseUrl + picture : null,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "MAD",
          "price": price,
          "availability": "https://schema.org/InStock",
          "url": `https://rents.ma/en/${city}/${category}/${url}`
        },
        "url": `https://rents.ma/en/${city}/${category}/${url}`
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
  const category = params.category.replace('-for-rent', '');
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;

  return {
    title: `Find ${category} for Rent in ${displayCity} - RENTS.ma`,
    description: `Discover top ${category} rental options in ${displayCity} on RENTS.ma. From quality listings to trusted providers, find the best rentals available in ${displayCity}.`,
    keywords: `${category} rentals in ${displayCity}, ${displayCity} ${category} for rent, Best ${category} rentals ${displayCity}, Trusted ${category} rentals in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}/${category}-for-rent`,
      title: `Find ${category} for Rent in ${displayCity} - RENTS.ma`,
      description: `Explore trusted ${category} rental options in ${displayCity} on RENTS.ma. Find the best listings from trusted providers.`,
      images: [
        {
          url: categoryImage, // Replace with a category-specific or generic image
          width: 1200,
          height: 630,
          alt: `Find ${category} for Rent in ${displayCity} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Find ${category} for Rent in ${displayCity} - RENTS.ma`,
      description: `Discover top ${category} rental options in ${displayCity} on RENTS.ma. From quality listings to trusted providers, find the best rentals available in ${displayCity}.`,
      image: categoryImage, // Replace with a category-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}/${category}-for-rent`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}-for-rent`,
        ar: `https://rents.ma/ar/${city}/${category}-for-rent`,
        fr: `https://rents.ma/fr/${city}/${category}-for-rent`,
      },
    },
  };
}


















export default async function HomeCategoryPage({ params }) {



  const { city } = params;
  const category = params.category.replace('-for-rent', '');

  const displayCity = city === 'all-cities' ? 'All Morocco' : city;

  const seoTitle= `Find ${category} for Rent in ${displayCity} - Explore a wide selection of premium ${category} rental options on RENTS.m`;

  const seoDescription = `Looking to find the best ${category} for rent in ${displayCity}?
  Explore a wide selection of premium ${category} rental options on RENTS.ma, the leading platform for rentals in Morocco.
  Whether you need short-term or long-term rentals, RENTS.ma connects you with trusted providers offering quality listings
  in ${displayCity}. Compare prices, check availability, and discover exclusive offers from verified owners and agencies.
  Contact providers directly via phone or use the secure chat feature to book your rental with confidence.`;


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

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}/${category}?page=1`;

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
          id="category-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: `${category} Rentals in ${displayCity} | RENTS.ma`,
              url: `https://rents.ma/en/${city}/${category}-for-rent`,
              description: `Explore the best ${category} rentals in ${displayCity}. Discover trusted listings and providers on RENTS.ma.`,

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


          <Script
            type="application/ld+json"
            id="itemlist-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(itemListStructuredData),
            }}
          />

        {/* Render Category-Specific Content */}
        <HomeViewCategory listingData={listingData} params={params} seoDescription={seoDescription}  seoTitle={seoTitle} />
      </MainLayout>


    );



  } catch (error) {
    console.error('Error fetching Listing data:', error);


    return <HomeViewCategory params={params} listingData={null} />;
  }
}







HomeCategoryPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,


  }).isRequired,
};

