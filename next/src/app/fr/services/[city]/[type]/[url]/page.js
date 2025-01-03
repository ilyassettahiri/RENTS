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

    title: `${listingTitle} | Louer ${type} à ${city}`,
    description: `${type} à ${city}, ${listingDescription}`,

    keywords: `${type} à ${city}, Engagez ${type} à ${city}, Services ${type} fiables ${city}, Professionnels ${type} ${city}, ${type} sur RENTS.ma`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/services/${city}/${type}/${url}`,

      title: `${listingTitle} | Louer ${type} à ${city}`,
      description: `${type} à ${city}, ${listingDescription}`,

      images: [
        {
          url: listingPicture, // Remplacez par une image spécifique ou générique
          width: 1200,
          height: 630,
          alt: `Engagez ${type} à ${city} - Services Fiables sur RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | Louer ${type} à ${city}`,
      description: `${type} à ${city}, ${listingDescription}`,

      image: listingPicture, // Remplacez par une image spécifique ou générique
    },
    alternates: {
      canonical: `https://rents.ma/fr/services/${city}/${type}/${url}`,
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
    // Fetch job data server-side
    const response = await axios.get(serviceEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    const serviceData = response.data;
    const listingTitle = serviceData?.data?.attributes?.title;
    const seoDescription = `Vous cherchez à engager les meilleurs services de ${type} à ${city} ?
    Découvrez des services professionnels et de confiance comme "${listingTitle}" uniquement sur RENTS.ma,
    la principale plateforme de services fiables au Maroc. Trouvez des prestataires qualifiés offrant des services de ${type},
    comparez les options et choisissez celui qui convient le mieux à vos besoins. Que vous recherchiez une assistance personnelle,
    des services d'amélioration de la maison ou une expertise professionnelle, RENTS.ma vous met en relation avec des prestataires
    de services vérifiés à ${city}. Contactez directement le prestataire par téléphone ou utilisez la fonction de chat sécurisé pour
    toute question et réservation.`;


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
              name: `${type} à ${city}`,
              description: `Détails sur les services ${type} à ${city}. Connectez-vous avec des prestataires de confiance sur RENTS.ma.`,
              provider: {
                "@type": "Organization",
                name: "RENTS.ma",
                url: "https://rents.ma",
              },
              areaServed: city,
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `https://rents.ma/fr/services/${city}/${type}/${url}`,
              },
            }),
          }}
        />
        <ServicePageView params={params} serviceData={serviceData} seoDescription={seoDescription}/>
      </MainLayout>
    );



  } catch (error) {
    console.error('Error fetching service data:', error);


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
