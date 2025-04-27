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
          "url": `https://rents.ma/fr/services/${city}/${url}`
        },
        "url": `https://rents.ma/fr/services/${city}/${url}`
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
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;



  return {
    title: `Trouvez des Services Professionnels à ${displayCity} - Prestataires de Confiance sur Rents.ma`,
    description: `Découvrez des professionnels qualifiés à ${displayCity} sur Rents.ma. Connectez-vous avec des prestataires fiables offrant une large gamme de services pour répondre à vos besoins. Explorez les meilleures options à ${displayCity} dès aujourd’hui !`,
    keywords: `Services professionnels à ${displayCity}, Engagez des professionnels qualifiés à ${displayCity}, Prestataires de services à ${displayCity}, Services fiables à ${displayCity}, Services à ${displayCity} sur Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/services/${city}`,
      title: `Trouvez des Services Professionnels à ${displayCity} - Prestataires de Confiance sur Rents.ma`,
      description: `Trouvez des professionnels fiables et qualifiés offrant des services à ${displayCity}. Découvrez les meilleurs prestataires sur Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique ou générique
          width: 1200,
          height: 630,
          alt: `Trouvez des Services Professionnels à ${displayCity} - Prestataires de Confiance sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Trouvez des Services Professionnels à ${displayCity} - Prestataires de Confiance sur Rents.ma`,
      description: `Trouvez des professionnels fiables et qualifiés offrant des services à ${displayCity}. Découvrez les meilleurs prestataires sur Rents.ma.`,
      image: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique ou générique
    },
    alternates: {
      canonical: `https://rents.ma/fr/services/${city}`,
      languages: {
        en: `https://rents.ma/en/services/${city}`,
        ar: `https://rents.ma/ar/services/${city}`,
        fr: `https://rents.ma/fr/services/${city}`,
      },
    },
  };
}



export default async function ServicesPageCity  ({ params })  {
  const { city } = params;
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  const seoTitle = `Trouvez des services professionnels à ${displayCity} - Prestataires de confiance sur Rents.ma`;

  const seoDescription = `Vous recherchez des services professionnels fiables à ${displayCity} ?
  Découvrez une large sélection de prestataires qualifiés sur Rents.ma, la principale plateforme
  de services de confiance au Maroc. Que vous ayez besoin de services de maintenance,
  de réparation automobile, de traiteur ou d'autres services spécialisés, Rents.ma vous connecte
  avec les meilleurs prestataires à ${displayCity}. Comparez les options, découvrez des experts vérifiés
  et contactez-les directement par téléphone ou via le chat sécurisé pour une réservation facile et rapide.`;



  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Accueil",
        "item": "https://rents.ma/fr"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "services",
        "item": `https://rents.ma/fr/services`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/fr/services/${city}`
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
                  name: `Services Professionnels à ${displayCity} | Rents.ma`,
                  url: `https://rents.ma/fr/services/${city}`,
                  description: `Découvrez des services professionnels fiables à ${displayCity}. Connectez-vous avec des prestataires qualifiés pour vos besoins.`,
                  mainEntity: {
                    "@type": "ItemList",
                    itemListElement: [
                      {
                        "@type": "ListItem",
                        position: 1,
                        name: 'Services d’Entretien de Maison',
                        url: `https://rents.ma/fr/services/${city}/nettoyage`,
                      },
                      {
                        "@type": "ListItem",
                        position: 2,
                        name: 'Services de Soins de voiture',
                        url: `https://rents.ma/fr/services/${city}/car-repair`,
                      },
                      {
                        "@type": "ListItem",
                        position: 3,
                        name: 'Services de traiteur',
                        url: `https://rents.ma/fr/services/${city}/traiteur`,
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

