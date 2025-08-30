import MainLayout from 'src/layouts/main';


import { notFound } from 'next/navigation';


import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';


import ExcursionPageView from 'src/sections/excursion-page/excursion-page-view';
import PropTypes from 'prop-types';

// ----------------------------------------------------------------------
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}

export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const displayCity = city === 'morocco' ? 'morocco' : city;


  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const listingEndpoint = `${API_URL}/excurtions/${params.url}`;

  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image

  let listingTitle = `Hire ${type} in ${displayCity} - Trusted Services on Rents.ma`; // Default title
  let listingDescription = `Discover all the details about ${type} services in ${displayCity}. Connect with trusted providers on Rents.ma for reliable and professional services.`;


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

    title: `${listingTitle}`,
    description: `${listingDescription}`,

    keywords: `${type} in ${displayCity}, Hire ${type} in ${displayCity}, Reliable ${type} services ${displayCity}, ${type} professionals ${displayCity}, ${type} on Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/excursions/${city}/${type}/${url}`,

      title: `${listingTitle}`,
      description: `${listingDescription}`,

      images: [
        {
          url: listingPicture, // Replace with a type-specific or generic image
          width: 1200,
          height: 630,
          alt: `Hire ${type} in ${displayCity} - Trusted Services on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle}`,
      description: `${listingDescription}`,

      image: listingPicture, // Replace with a type-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/excursions/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/excursions/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/excursions/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/excursions/${city}/${type}/${url}`,
      },
    },
  };
}







export default async function ExcursionPage({ params }) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const serviceEndpoint = `${API_URL}/excurtions/${params.url}`;

  const authToken = cookies().get('authToken')?.value;

  const enhancedParams = {
    ...params,
    category: params.category || 'excurtions', // Add 'category' if not present
  };

  const { city, type, url, category } = enhancedParams;
  const displayCity = city === 'morocco' ? 'morocco' : city;

  try {
    // Fetch job data server-side
    const response = await axios.get(serviceEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    const serviceData = response.data;


    if (!serviceData) {
      notFound();
    }

    const listingTitle = serviceData?.data?.attributes?.title;
    const seoDescription = `Looking to hire the best ${type} services in ${displayCity}?
    Explore professional and trusted service listings like "${listingTitle}" exclusively on Rents.ma,
    the leading platform for reliable services in Morocco. Find top-rated professionals offering ${type} services,
    compare options, and choose the most suitable provider for your needs. Whether you're seeking personal assistance,
    home improvement services, or professional expertise, Rents.ma connects you with verified service providers in ${displayCity}.
    Contact the service provider directly via phone or use the secure chat feature for inquiries and bookings.`;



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
          "name": "excursions",
          "item": `https://rents.ma/en/excursions`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": displayCity,
          "item": `https://rents.ma/en/excursions/${city}`
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": type,
          "item": `https://rents.ma/en/excursions/${city}/${type}`
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/en/excursions/${city}/${type}/${url}`
        }
      ]
    };


    return (
      <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="service-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Service",
              name: `${type} in ${displayCity}`,
              description: `Details about ${type} services in ${displayCity}. Connect with trusted providers on Rents.ma.`,
              provider: {
                "@type": "Organization",
                name: "RENTS.ma",
                url: "https://rents.ma",
              },
              areaServed: city,
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `https://rents.ma/en/excursions/${city}/${type}/${url}`,
              },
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
                "url": `https://rents.ma/en/excursions/${city}/${type}/${url}`,
                "telephone": serviceData?.data?.attributes?.phone ? `+212${serviceData?.data?.attributes?.phone}` : ""
              })
            }}
          />





        <ExcursionPageView params={enhancedParams} serviceData={serviceData} />
      </MainLayout>
    );


  } catch (error) {
    console.error('Error fetching service data:', error);


    return <ExcursionPageView params={enhancedParams} serviceData={null} />;
  }
}

ExcursionPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,

    url: PropTypes.string.isRequired,
  }).isRequired,
};
