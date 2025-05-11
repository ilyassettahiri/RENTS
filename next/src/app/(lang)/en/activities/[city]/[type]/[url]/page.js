import MainLayout from 'src/layouts/main';

import { notFound } from 'next/navigation';


import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import ActivitiePageView from 'src/sections/activitie-page/activitie-page-view';
import PropTypes from 'prop-types';

// ----------------------------------------------------------------------
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '');
}

export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const displayCity = city === 'morocco' ? 'morocco' : city;

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/activities/${params.url}`;

  let listingPicture = '/favicon/android-chrome-512x512.png';
  let listingTitle = `Best ${type} Activity in ${displayCity} - Top Experiences on Rents.ma`;
  let listingDescription = `Explore the finest ${type} activity in ${displayCity}. Discover top-rated experiences and book your next adventure with trusted listings on Rents.ma.`;


  try {
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    const listingData = response.data;
    listingTitle = listingData?.data?.attributes?.title || listingTitle;
    const rawDescription = listingData?.data?.attributes?.description || '';
    const plainDescription = stripHtmlTags(rawDescription);
    listingDescription = plainDescription.substring(0, 140).trim() || listingDescription;

    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${listingData?.data?.attributes?.picture || '/favicon/android-chrome-512x512.png'}`;
  } catch (error) {
    console.error('Error fetching listing data for metadata:', error);
  }

  return {
    title: `${listingTitle}`,
    description: listingDescription,
    keywords: `Best ${type} activity in ${displayCity}, Top experiences in ${displayCity}, ${type} tours in ${displayCity}, Trusted activities in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/activities/${city}/${type}/${url}`,
      title: `${listingTitle}`,
      description: listingDescription,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: `${listingTitle} - Top Experience in ${displayCity}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${listingTitle}`,
      description: listingDescription,
      image: listingPicture,
    },
    alternates: {
      canonical: `https://rents.ma/en/activities/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/activities/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/activities/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/activities/${city}/${type}/${url}`,
      },
    },
  };
}

export default async function ActivitiePage({ params }) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const serviceEndpoint = `${API_URL}/activities/${params.url}`;

  const authToken = cookies().get('authToken')?.value;

  const enhancedParams = {
    ...params,
    category: params.category || 'services',
  };

  const { city, type, url, category } = enhancedParams;
  const displayCity = city === 'morocco' ? 'morocco' : city;

  try {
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
    const seoDescription = `Looking for the best ${type} activity in ${displayCity}? Discover top-rated experiences on Rents.ma and book your next adventure with trusted listings.`;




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
          "name": "activities",
          "item": `https://rents.ma/en/activities`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": displayCity,
          "item": `https://rents.ma/en/activities/${city}`
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": type,
          "item": `https://rents.ma/en/activities/${city}/${type}`
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/en/activities/${city}/${type}/${url}`
        }
      ]
    };



    return (
      <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
        <Script
          type="application/ld+json"
          id="activitie-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Activity",
              name: `${type} in ${displayCity}`,
              description: `Discover the best ${type} activity in ${displayCity} on Rents.ma.`,
              provider: {
                "@type": "Organization",
                name: "RENTS.ma",
                url: "https://rents.ma",
              },
              areaServed: city,
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `https://rents.ma/en/activities/${city}/${type}/${url}`,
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
                "url": `https://rents.ma/en/activities/${city}/${type}/${url}`,
                "telephone": serviceData?.data?.attributes?.phone ? `+212${serviceData?.data?.attributes?.phone}` : ""
              })
            }}
          />




        <ActivitiePageView params={enhancedParams} serviceData={serviceData}  />
      </MainLayout>
    );
  } catch (error) {
    console.error('Error fetching service data:', error);

    return <ActivitiePageView params={enhancedParams} serviceData={null} />;
  }
}

ActivitiePage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
