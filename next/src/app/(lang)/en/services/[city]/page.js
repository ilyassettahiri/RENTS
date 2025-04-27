import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ServicesListViewCity from 'src/sections/services-list/services-list-view-city';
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
          "url": `https://rents.ma/en/services/${city}/${url}`
        },
        "url": `https://rents.ma/en/services/${city}/${url}`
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
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;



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
          url: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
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
      image: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/services/${city}`,
      languages: {
        en: `https://rents.ma/en/services/${city}`,
        ar: `https://rents.ma/ar/services/${city}`,
        fr: `https://rents.ma/fr/services/${city}`,
      },
    },
  };
}



export default async function ServicesPageCity ({ params }) {
  const { city } = params;
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;

  const seoTitle = `Hire Professional Services in ${displayCity} - Trusted Providers on Rents.ma`;

  const seoDescription = `Looking for reliable professional services in ${displayCity}?
  Explore a wide range of skilled service providers on Rents.ma, Morocco's leading platform for trusted service rentals.
  Whether you need home maintenance, car repairs, catering, or specialized professional services, Rents.ma connects you
  with the best providers in ${displayCity}. Discover verified experts, compare options, and contact service providers directly
  via phone or secure chat for a hassle-free booking experience.`;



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



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchservice/${city}?page=1`;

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
          <ServicesListViewCity listingData={listingData} params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
        </MainLayout>
      );



        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ServicesListViewCity params={params} listingData={null} />;
  }


};


ServicesPageCity.propTypes = {
  params: PropTypes.shape({

    city: PropTypes.string.isRequired,

  }).isRequired,
};

