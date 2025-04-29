import MainLayout from 'src/layouts/main';

import HomeViewType from 'src/sections/home/home-view-city';
import Typography from '@mui/material/Typography';


import axios from 'axios';

import { cookies } from 'next/headers';


import Script from 'next/script';

import PropTypes from 'prop-types';



const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};



function capitalizeFirstLetter(string) {
  if (!string) return '';
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
}

export async function generateMetadata({ params }) {
  const { city,category, type } = params;

  const displayCategory = capitalizeFirstLetter(category);

  const displayCity = city === 'all-morocco' ? 'morocco' : city;


  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;

  return {
    title: `${displayCategory} for rent in ${displayCity} State from $10/day | Rents.ma`,
    description: `Discover the best ${category} for rent in ${displayCity}. Browse quality ${category} rentals and trusted providers on Rents.ma.`,
    keywords: `${category} for rent ${displayCity}, ${category} for hire in ${displayCity}, rent ${category} ${displayCity}, trusted ${category} hire ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}/${category}/${type}`,
      title: `${displayCategory} for rent in ${displayCity} State from $10/day | Rents.ma`,
      description: `Discover the best ${category} for rent in ${displayCity}. Browse quality ${category} rentals and trusted providers on Rents.ma.`,
      images: [
        {
          url: categoryImage, // Replace with a type-specific or generic image
          width: 1200,
          height: 630,
          alt: `${displayCategory} for rent in ${displayCity} State from $10/day | Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${displayCategory} for rent in ${displayCity} State from $10/day | Rents.ma`,
      description: `Discover the best ${category} for rent in ${displayCity}. Browse quality ${category} rentals and trusted providers on Rents.ma.`,
      image: categoryImage, // Replace with a type-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}/${category}/${type}`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}/${type}`,
        ar: `https://rents.ma/ar/${city}/${category}/${type}`,
        fr: `https://rents.ma/fr/${city}/${category}/${type}`,
      },
    },
  };
}

















export default async function HomeTypePage({ params }) {



  const { city, category, type } = params;

  const displayCategory = capitalizeFirstLetter(category);

  const displayCity = city === 'all-morocco' ? 'morocco' : city;


  const seoTitle   = `${displayCategory} for rent in ${displayCity}`;

  const seoDescription =
    `Looking for ${category} for rent in ${displayCity}?` +
    ` Explore a wide selection of premium ${category} for rent options on Rents.ma.`;
  const seoH3 = `Affordable ${category} for rent deals near you in ${displayCity}`;

  const seoPagedetail = `
    Discover an unbeatable selection of ${category} for rent in ${displayCity} with Rents.ma.
    Filter by price, availability, provider rating and more to find your perfect match.
    Secure booking, multiple payment options, and 24/7 support mean you can rent with confidence.
    Whether it’s a short getaway or a long-term hire, Rents.ma connects you with trusted providers
    offering transparent pricing, high-quality equipment, and top-notch service.`;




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


    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: `How do I book ${category} for rent in ${displayCity}?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `Search for available ${category} in ${displayCity}, pick dates, add extras (insurance, GPS), and pay securely. You’ll get instant confirmation via email and SMS.`
          }
        },
        {
          "@type": "Question",
          name: `What documents are required to rent ${category}?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `You’ll need a valid driver’s license or government ID and a credit/debit card for the deposit. Some providers may request proof of address.`
          }
        },
        {
          "@type": "Question",
          name: `Can I extend my ${category} rental in ${displayCity}?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `Yes—log in to your Rents.ma account, go to active bookings, and request an extension. Providers typically respond within hours.`
          }
        }
      ]
    };


    return (


      <MainLayout headerOnDark headerColor="white">
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="type-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: `${category} for rent in ${displayCity} | Rents.ma`,
              url: `https://rents.ma/en/${city}/${category}/${type}`,
              description: `Explore the best ${category} for rent in ${displayCity}. Discover trusted listings and providers on Rents.ma.`,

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
            id="faq-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(faqSchema)
            }}
          />




            <Typography component="h1" sx={visuallyHidden}> {seoTitle}</Typography>

            <Typography component="h2" sx={visuallyHidden}> {seoDescription}</Typography>

            <Typography component="h3" sx={visuallyHidden}> {seoH3}</Typography>


            <Typography component="p" sx={visuallyHidden}> {seoPagedetail}</Typography>



        {/* Render Type-Specific Content */}
        <HomeViewType listingData={listingData} params={params}  />
      </MainLayout>


    );



  } catch (error) {
    console.error('Error fetching Listing data:', error);


    return <HomeViewType params={params} listingData={null} />;
  }
}









HomeTypePage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,

  }).isRequired,
};

