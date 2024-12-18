import axios from 'axios';

import { cookies } from 'next/headers';

import StoreView from 'src/sections/store/store-view';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}

export async function generateMetadata({ params }) {
  const { url } = params;


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/stores/${url}`;
  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image
  let listingTitle = `${url} Store - RENTS.ma | Discover Trusted Businesses`; // Default title
  let listingDescription = `Explore the ${url} store on RENTS.ma. Discover trusted rentals for cars, properties, equipment, and more.`;

  try {
    // Fetch the listing data
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    const listingData = response.data;
    listingTitle = listingData?.data?.attributes?.name || listingTitle;
    const rawDescription = listingData?.data?.attributes?.description || '';
    const plainDescription = stripHtmlTags(rawDescription); // Remove HTML tags
    listingDescription = plainDescription.substring(0, 300).trim() || listingDescription; // First 300 characters

    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_BASE_UR}${listingData?.data?.attributes?.profile_picture || '/favicon/android-chrome-512x512.png'}`;
  } catch (error) {
    console.error('Error fetching listing data for metadata:', error);
  }



  return {

    title: `${listingTitle} | RENTS.ma`,
    description: listingDescription,
    keywords: `Magasin ${url}, Entreprises de confiance, Services de location, Locations ${url}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/store/${url}`,


      title: `${listingTitle} | RENTS.ma`,
      description: listingDescription,
      images: [
        {
          url: listingPicture, // Remplacez par une image spécifique ou générique
          width: 1200,
          height: 630,
          alt: `Magasin ${url} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | RENTS.ma`,
      description: listingDescription,
      image: listingPicture, // Remplacez par une image spécifique ou générique
    },
    alternates: {
      canonical: `https://rents.ma/fr/store/${url}`,
      languages: {
        en: `https://rents.ma/en/store/${url}`,
        ar: `https://rents.ma/ar/store/${url}`,
        fr: `https://rents.ma/fr/store/${url}`,
      },
    },
  };
}



const EcommerceLandingPage = ({ params }) => {
  const { url } = params;

  return (
    <>
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="store-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `Magasin ${url} - RENTS.ma`,
            url: `https://rents.ma/fr/store/${url}`,
            description: `Découvrez des services et des locations fiables au magasin ${url} sur RENTS.ma.`,
          }),
        }}
      />
      {/* Render Store Content */}
      <StoreView params={params} />
    </>
  );
};

EcommerceLandingPage.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
};

export default EcommerceLandingPage;
