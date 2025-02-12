import MainLayout from 'src/layouts/main';


import ServicesListViewType from 'src/sections/services-list/services-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'all-cities' ? 'Tout le Maroc' : city;


  return {
    title: `Engagez des Services Professionnels ${type} à ${displayCity} - Prestations Fiables sur RENTS.ma`,
    description: `Besoin de services ${type} fiables à ${displayCity} ? RENTS.ma vous met en relation avec des professionnels de confiance prêts à répondre à vos besoins.`,
    keywords: `Services professionnels ${type} à ${displayCity}, Prestations ${type} à ${displayCity}, Fournisseurs ${type} fiables ${displayCity}, Engagez ${type} à ${displayCity}, ${type} sur RENTS.ma`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/services/${city}/${type}`,
      title: `Engagez des Services Professionnels ${type} à ${displayCity} - Prestations Fiables sur RENTS.ma`,
      description: `Découvrez des services ${type} fiables à ${displayCity} sur RENTS.ma. Connectez-vous avec des professionnels qualifiés pour répondre à vos besoins.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique ou générique
          width: 1200,
          height: 630,
          alt: `Engagez des Services Professionnels ${type} à ${displayCity} - Prestations Fiables sur RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Engagez des Services Professionnels ${type} à ${displayCity} - Prestations Fiables sur RENTS.ma`,
      description: `Découvrez des services ${type} fiables à ${displayCity} sur RENTS.ma. Connectez-vous avec des professionnels qualifiés pour répondre à vos besoins.`,
      image: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique ou générique
    },
    alternates: {
      canonical: `https://rents.ma/fr/services/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/services/${city}/${type}`,
        ar: `https://rents.ma/ar/services/${city}/${type}`,
        fr: `https://rents.ma/fr/services/${city}/${type}`,
      },
    },
  };
}



const ServicesPageType = ({ params }) => {
  const { city, type } = params;
  const displayCity = city === 'all-cities' ? 'Tout le Maroc' : city;

  const seoTitle = `Engagez des services professionnels de ${type} à ${displayCity} - Experts de confiance sur RENTS.ma`;

  const seoDescription = `Vous recherchez des services de ${type} fiables à ${displayCity} ?
  RENTS.ma vous connecte avec des professionnels de confiance spécialisés dans ${type} pour répondre à vos besoins.
  Que vous ayez besoin de services de maintenance, de planification d'événements, d'assistance technique ou d'autres services spécialisés,
  trouvez les meilleurs prestataires à ${displayCity}. Explorez des experts vérifiés, comparez les services et réservez facilement via RENTS.ma.
  Contactez directement les prestataires par téléphone ou utilisez la fonction de chat sécurisé pour une réservation sans tracas.`;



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
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/fr/services/${city}/${type}`
      },

    ]
  };


  return (
    <MainLayout>
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="services-type-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `Services Professionnels ${type} à ${displayCity} | RENTS.ma`,
            url: `https://rents.ma/fr/services/${city}/${type}`,
            description: `Trouvez des services ${type} fiables à ${displayCity} sur RENTS.ma. Connectez-vous avec des professionnels qualifiés pour répondre à vos besoins.`,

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
      <ServicesListViewType params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
    </MainLayout>
  );
};


ServicesPageType.propTypes = {
  params: PropTypes.shape({
    // Add the necessary params validation
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

export default ServicesPageType;
