import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ServicesListViewType from 'src/sections/services-list/services-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'all-morocco' ? 'all morocco' : city;


  return {
    title: `Hire Professional ${type} in ${displayCity} - Trusted Services on Rents.ma`,
    description: `Need reliable ${type} services in ${displayCity}? Rents.ma connects you with trusted professionals ready to meet your needs.`,
    keywords: `Professional ${type} in ${displayCity}, ${type} services ${displayCity}, Reliable ${type} providers ${displayCity}, Hire ${type} in ${displayCity}, ${type} on Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/services/${city}/${type}`,
      title: `Hire Professional ${type} in ${displayCity} - Trusted Services on Rents.ma`,
      description: `Find reliable ${type} services in ${displayCity} on Rents.ma. Connect with skilled professionals to meet your needs.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a type-specific or generic image
          width: 1200,
          height: 630,
          alt: `Hire Professional ${type} in ${displayCity} - Trusted Services on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Hire Professional ${type} in ${displayCity} - Trusted Services on Rents.ma`,
      description: `Find reliable ${type} services in ${displayCity} on Rents.ma. Connect with skilled professionals to meet your needs.`,
      image: '/favicon/android-chrome-512x512.png', // Replace with a type-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/services/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/services/${city}/${type}`,
        ar: `https://rents.ma/ar/services/${city}/${type}`,
        fr: `https://rents.ma/fr/services/${city}/${type}`,
      },
    },
  };
}


export default async function ServicesPageType ({ params }) {
  const { city, type } = params;
  const displayCity = city === 'all-morocco' ? 'all morocco' : city;


  const seoTitle = `Hire Professional ${type} Services in ${displayCity} - Trusted Experts on Rents.ma`;

  const seoDescription = `Looking for reliable ${type} services in ${displayCity}?
  Rents.ma connects you with trusted professionals specializing in ${type} to meet your needs.
  Whether you require home maintenance, event planning, technical support, or specialized professional services,
  you can find top-rated providers in ${displayCity}. Explore verified experts, compare services, and book easily through Rents.ma.
  Contact providers directly via phone or use the secure chat feature for a smooth booking experience.`;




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
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/en/services/${city}/${type}`
      },

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchservice/${city}/${type}?page=1`;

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



      return (
        <MainLayout headerOnDark headerColor="white">
          {/* Page-Specific Structured Data */}
          <Script
            type="application/ld+json"
            id="services-type-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `Professional ${type} in ${displayCity} | Rents.ma`,
                url: `https://rents.ma/en/services/${city}/${type}`,
                description: `Find reliable ${type} services in ${displayCity} on Rents.ma. Connect with skilled professionals to meet your needs.`,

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



          {/* Render Type-Specific Content */}
          <ServicesListViewType listingData={listingData} params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
        </MainLayout>
      );




        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ServicesListViewType params={params} listingData={null} />;
  }



};

ServicesPageType.propTypes = {
  params: PropTypes.shape({
    // Add the necessary params validation
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

