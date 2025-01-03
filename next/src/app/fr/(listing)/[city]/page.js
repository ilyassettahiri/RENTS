import MainLayout from 'src/layouts/main';


import HomeViewCity from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';


const categories = [

  { value: 'activities', label: 'Activities' },
  { value: 'apartments', label: 'Apartments' },
  { value: 'cars', label: 'Cars' },

  { value: 'motorcycles', label: 'Motorcycles' },

  { value: 'surf', label: 'Surf' },

  { value: 'transportation', label: 'Transportation' },
  { value: 'offices', label: 'Offices' },

  { value: 'engins', label: 'Engins' },


  { value: 'bicycles', label: 'Bicycles' },
  { value: 'villas', label: 'Villas' },

  { value: 'boats', label: 'Boats' },

  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'riads', label: 'Riads' },

  { value: 'scooters', label: 'Scooters' },
  { value: 'diving', label: 'Diving' },
  { value: 'trucks', label: 'Trucks' },
  { value: 'caravans', label: 'Caravans' },

  { value: 'clothes', label: 'Clothes' },

  { value: 'drones', label: 'Drones' },
  { value: 'eclairage', label: 'Eclairage' },
  { value: 'electrical-tools', label: 'Electrical Tools' },
  { value: 'football', label: 'Football' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'golf', label: 'Golf' },
  { value: 'home-appliances', label: 'Home Appliances' },

  { value: 'jewelry', label: 'Jewelry' },
  { value: 'ladders', label: 'Ladders' },

  { value: 'lighting', label: 'Lighting' },
  { value: 'books', label: 'Books' },
  { value: 'shops', label: 'Shops' },
  { value: 'houses', label: 'Houses' },
  { value: 'mechanical-tools', label: 'Mechanical Tools' },
  { value: 'mobilier', label: 'Mobilier' },




  { value: 'boxing', label: 'Boxing' },

  { value: 'cameras', label: 'Cameras' },



  { value: 'tents', label: 'Tents' },
  { value: 'lands', label: 'Lands' },
  { value: 'audio', label: 'Audio' },
  { value: 'tablets', label: 'Tablets' },
  { value: 'laptops', label: 'Laptops' },
  { value: 'sound-systems', label: 'Sound Systems' },
  { value: 'routers', label: 'Routers' },
  { value: 'chargers', label: 'Chargers' },
  { value: 'gym', label: 'Gym' },
  { value: 'musical', label: 'Musical' },
  { value: 'photography', label: 'Photography' },
  { value: 'power-tools', label: 'Power Tools' },
  { value: 'pressure-washers', label: 'Pressure Washers' },
  { value: 'printers', label: 'Printers' },
  { value: 'hunting', label: 'Hunting' },
  { value: 'billiard', label: 'Billiard' }
];


const generateListItems = (categoriess, city) =>
  categoriess.map((categoryy, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `${categoryy.label} for rent`, // Adjust this text for each specific language script
    url: `https://rents.ma/fr/${city}/${categoryy.value}/${categoryy.value}-for-rent`, // Locale removed
}));

export async function generateMetadata({ params }) {
  const { city } = params;

  return {
    title: `Explorez les locations à ${city} - Voitures, équipements et plus | RENTS.ma`,
    description: `Découvrez les meilleures options de location à ${city} avec RENTS.ma. Louez des véhicules, outils, électroniques, et plus auprès de fournisseurs de confiance.`,
    keywords: `Locations à ${city}, Locations de voitures à ${city}, Locations d’équipements à ${city}, Outils à louer à ${city}, Électroniques à louer à ${city}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}`,
      title: `Explorez les locations à ${city} - Voitures, équipements et plus | RENTS.ma`,
      description: `Découvrez les meilleures options de location à ${city} avec RENTS.ma. Louez des véhicules, outils, électroniques, et plus auprès de fournisseurs de confiance.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
          width: 1200,
          height: 630,
          alt: `Explorez les locations à ${city} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Explorez les locations à ${city} - Voitures, équipements et plus | RENTS.ma`,
      description: `Découvrez les meilleures options de location à ${city} avec RENTS.ma. Louez des véhicules, outils, électroniques, et plus auprès de fournisseurs de confiance.`,
      image: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/fr/${city}`,
      languages: {
        en: `https://rents.ma/en/${city}`,
        ar: `https://rents.ma/ar/${city}`,
        fr: `https://rents.ma/fr/${city}`,
      },
    },
  };
}


const HomeCityPage = ({ params }) => {
  const { city } = params;


  const seoTitle = `Explorez les meilleures locations à ${city} - Voitures, Outils, Électronique & Plus | RENTS.ma`;

  const seoDescription = `Vous cherchez des options de location fiables à ${city} ?
  Découvrez une large sélection de locations premium, notamment des voitures, outils,
  électroniques et bien plus sur RENTS.ma. Comparez les annonces, vérifiez la disponibilité
  et connectez-vous avec des prestataires de confiance à ${city} pour des locations à court et long terme.
  Que vous ayez besoin de véhicules pour voyager, d'équipements pour des événements ou d'outils professionnels,
  RENTS.ma est votre plateforme idéale pour des locations sécurisées et de qualité. Réservez directement ou contactez
  les prestataires par téléphone ou via le chat sécurisé.`;



  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="city-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `Locations à ${city} | RENTS.ma`,
            url: `https://rents.ma/fr/${city}`,
            description: `Trouvez des voitures, outils, électroniques, et plus à louer à ${city}. Fournisseurs de confiance sur RENTS.ma.`,
            mainEntity: {
              "@type": "ItemList",

              itemListElement: generateListItems(categories, city),

            },
          }),
        }}
      />
      {/* Render City-Specific Content */}
      <HomeViewCity params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
    </MainLayout>
  );
};

HomeCityPage.propTypes = {
  params: PropTypes.shape({

    city: PropTypes.string.isRequired,


  }).isRequired,
};

export default HomeCityPage;
