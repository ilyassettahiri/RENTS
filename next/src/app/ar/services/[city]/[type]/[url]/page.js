import MainLayout from 'src/layouts/main';


import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import ServicePageView from 'src/sections/service-page/service-page-view';
import PropTypes from 'prop-types';

// ----------------------------------------------------------------------
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}

export async function generateMetadata({ params }) {
  const { city, type, url } = params;



  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const listingEndpoint = `${API_URL}/services/${params.url}`;

  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image
  let listingTitle = `Hire ${type} in ${city} - Trusted Services on RENTS.ma`; // Default title
  let listingDescription = `Discover all the details about ${type} services in ${city}. Connect with trusted providers on RENTS.ma for reliable and professional services.`;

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
    listingDescription = plainDescription.substring(0, 300).trim() || listingDescription; // First 300 characters


    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${listingData?.data?.attributes?.picture || '/favicon/android-chrome-512x512.png'}`;
  } catch (error) {
    console.error('Error fetching listing data for metadata:', error);
  }


  return {

    title: `${listingTitle} | RENTS.ma`,
    description: listingDescription,
    keywords: `${type} في ${city}, توظيف ${type} في ${city}, خدمات ${type} موثوقة ${city}, محترفو ${type} ${city}, ${type} على RENTS.ma`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/services/${city}/${type}/${url}`,

      title: `${listingTitle} | RENTS.ma`,
      description: listingDescription,
      images: [
        {
          url: listingPicture, // استبدل بصورة خاصة بالنوع أو صورة عامة
          width: 1200,
          height: 630,
          alt: `توظيف ${type} في ${city} - خدمات موثوقة على RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | RENTS.ma`,
      description: listingDescription,
      image: listingPicture, // استبدل بصورة خاصة بالنوع أو صورة عامة
    },
    alternates: {
      canonical: `https://rents.ma/ar/services/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/services/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/services/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/services/${city}/${type}/${url}`,
      },
    },
  };
}

export default async function ServicePage({ params }) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const serviceEndpoint = `${API_URL}/services/${params.url}`;
  const { city, type, url } = params;
  const authToken = cookies().get('authToken')?.value;

  try {
    // Fetch service data server-side
    const response = await axios.get(serviceEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    const serviceData = response.data;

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
              name: `${type} في ${city}`,
              description: `تفاصيل عن خدمات ${type} في ${city}. تواصل مع مقدمي الخدمات الموثوقين على RENTS.ma.`,
              provider: {
                "@type": "Organization",
                name: "RENTS.ma",
                url: "https://rents.ma",
              },
              areaServed: city,
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `https://rents.ma/ar/services/${city}/${type}/${url}`,
              },
            }),
          }}
        />
        <ServicePageView params={params} serviceData={serviceData} />
      </MainLayout>
    );

  } catch (error) {
    console.error('Error fetching service data:', error);

    // Pass null to ServicePageView in case of an error
    return <ServicePageView params={params} serviceData={null} />;
  }
}

ServicePage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
