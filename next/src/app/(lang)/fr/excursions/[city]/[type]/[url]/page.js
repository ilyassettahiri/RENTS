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
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;



  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const listingEndpoint = `${API_URL}/excursions/${params.url}`;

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

    keywords: `${type} à ${displayCity}, Engagez ${type} à ${displayCity}, Services ${type} fiables ${displayCity}, Professionnels ${type} ${displayCity}, ${type} sur Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/excursions/${city}/${type}/${url}`,

      title: `${listingTitle}`,
      description: `${listingDescription}`,

      images: [
        {
          url: listingPicture, // Remplacez par une image spécifique ou générique
          width: 1200,
          height: 630,
          alt: `Engagez ${type} à ${displayCity} - Services Fiables sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle}`,
      description: `${listingDescription}`,

      image: listingPicture, // Remplacez par une image spécifique ou générique
    },
    alternates: {
      canonical: `https://rents.ma/fr/excursions/${city}/${type}/${url}`,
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
  const serviceEndpoint = `${API_URL}/excursions/${params.url}`;
  const { city, type, url } = params;
  const authToken = cookies().get('authToken')?.value;
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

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
    const seoDescription = `Vous cherchez à engager les meilleurs services de ${type} à ${displayCity} ?
    Découvrez des services professionnels et de confiance comme "${listingTitle}" uniquement sur Rents.ma,
    la principale plateforme de services fiables au Maroc. Trouvez des prestataires qualifiés offrant des services de ${type},
    comparez les options et choisissez celui qui convient le mieux à vos besoins. Que vous recherchiez une assistance personnelle,
    des services d'amélioration de la maison ou une expertise professionnelle, Rents.ma vous met en relation avec des prestataires
    de services vérifiés à ${displayCity}. Contactez directement le prestataire par téléphone ou utilisez la fonction de chat sécurisé pour
    toute question et réservation.`;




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
          "name": "excursions",
          "item": `https://rents.ma/fr/excursions`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": displayCity,
          "item": `https://rents.ma/fr/excursions/${city}`
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": type,
          "item": `https://rents.ma/fr/excursions/${city}/${type}`
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/fr/excursions/${city}/${type}/${url}`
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
              name: `${type} à ${displayCity}`,
              description: `Détails sur les services ${type} à ${displayCity}. Connectez-vous avec des prestataires de confiance sur Rents.ma.`,
              provider: {
                "@type": "Organization",
                name: "RENTS.ma",
                url: "https://rents.ma",
              },
              areaServed: city,
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `https://rents.ma/fr/excursions/${city}/${type}/${url}`,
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
                "url": `https://rents.ma/fr/excursions/${city}/${type}/${url}`,
                "telephone": serviceData?.data?.attributes?.phone ? `+212${serviceData?.data?.attributes?.phone}` : ""
              })
            }}
          />





        <ExcursionPageView params={params} serviceData={serviceData} />
      </MainLayout>
    );



  } catch (error) {
    console.error('Error fetching service data:', error);


    return <ExcursionPageView params={params} serviceData={null} />;
  }
}

ExcursionPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
