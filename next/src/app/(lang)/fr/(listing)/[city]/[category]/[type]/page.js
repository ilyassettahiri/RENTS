import MainLayout from 'src/layouts/main';

import axios from 'axios';

import { cookies } from 'next/headers';


import HomeViewType from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';

import Script from 'next/script';

const categoryTranslationsAr = {
  activities: 'Activités',
  apartments: 'Appartements',
  cars: 'Voitures',
  motorcycles: 'Motos',
  surf: 'Surf',
  transportation: 'Transport',
  offices: 'Bureaux',
  engins: 'Engins',
  bicycles: 'Vélos',
  villas: 'Villas',
  boats: 'Bateaux',
  'airport-taxis': 'Taxis aéroport',
  riads: 'Riads',
  scooters: 'Scooters',
  diving: 'Plongée',
  trucks: 'Camions',
  caravans: 'Caravanes',
  clothes: 'Vêtements',
  drones: 'Drones',
  eclairage: 'Éclairage',
  'electrical-tools': 'Outils électriques',
  football: 'Football',
  tennis: 'Tennis',
  furniture: 'Mobilier',
  gaming: 'Jeux vidéo',
  golf: 'Golf',
  'home-appliances': 'Appareils électroménagers',
  jewelry: 'Bijoux',
  ladders: 'Échelles',
  lighting: 'Éclairage',
  books: 'Livres',
  shops: 'Boutiques',
  houses: 'Maisons',
  'mechanical-tools': 'Outils mécaniques',
  restaurants: 'Restaurants',
  boxing: 'Boxe',
  cameras: 'Appareils photo',
  tents: 'Tentes',
  lands: 'Terrains',
  audio: 'Audio',
  tablets: 'Tablettes',
  laptops: 'Ordinateurs portables',
  'sound-systems': 'Systèmes audio',
  routers: 'Routeurs',
  chargers: 'Chargeurs',
  gym: 'Salle de sport',
  musical: 'Musique',
  photography: 'Photographie',
  'power-tools': 'Outils électriques',
  'pressure-washers': 'Nettoyeurs haute pression',
  printers: 'Imprimantes',
  hunting: 'Chasse',
  billiard: 'Billard',
};

const translateCategoryToAr = (category) => categoryTranslationsAr[category] || category;



export async function generateMetadata({ params }) {
  const { city, type } = params;
  const category = params.category.replace('-for-rent', '');

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const displayCity = city === 'all-cities' ? 'Tout le Maroc' : city;

  return {
    title: `Louez ${translatedCategory} à ${displayCity} - RENTS.ma`,
    description: `Explorez les meilleures annonces de location de ${translatedCategory} à ${displayCity} sur RENTS.ma. Trouvez des options de qualité et des fournisseurs de confiance pour répondre à vos besoins à ${displayCity}.`,
    keywords: `Locations de ${translatedCategory} à ${displayCity}, ${displayCity} ${translatedCategory} à louer, Meilleures locations de ${translatedCategory} à ${displayCity}, Locations de ${translatedCategory} fiables à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}/${category}/${type}`,
      title: `Louez ${translatedCategory} à ${displayCity} - RENTS.ma`,
      description: `Explorez des annonces fiables pour la location de ${translatedCategory} à ${displayCity}. Trouvez des options de qualité auprès de fournisseurs de confiance sur RENTS.ma.`,
      images: [
        {
          url: categoryImage, // Replace with a type-specific or generic image
          width: 1200,
          height: 630,
          alt: `Louez ${translatedCategory} à ${displayCity} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Louez ${translatedCategory} à ${displayCity} - RENTS.ma`,
      description: `Découvrez les meilleures options de location de ${translatedCategory} à ${displayCity} sur RENTS.ma. Trouvez des annonces de qualité et des fournisseurs fiables à ${displayCity}.`,
      image: categoryImage, // Replace with a type-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/fr/${city}/${category}/${type}`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}/${type}`,
        ar: `https://rents.ma/ar/${city}/${category}/${type}`,
        fr: `https://rents.ma/fr/${city}/${category}/${type}`,
      },
    },
  };
}




export default async function HomeTypePage  ({ params })  {
  const { city, category, type } = params;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const displayCity = city === 'all-cities' ? 'Tout le Maroc' : city;

  const seoTitle = `Trouvez ${translatedCategory} à louer à ${displayCity} - Découvrez une large sélection d'options de location premium sur RENTS.ma`;

  const seoDescription = `Vous cherchez à louer le meilleur ${translatedCategory} à ${displayCity} ?
  Découvrez une large sélection d'options de location premium de ${translatedCategory} sur RENTS.ma,
  la principale plateforme de location au Maroc. Que vous ayez besoin d'une location à court ou à long terme,
  RENTS.ma vous connecte avec des prestataires de confiance offrant des annonces de qualité à ${displayCity}.
  Comparez les prix, vérifiez la disponibilité et profitez d'offres exclusives de propriétaires et d'agences vérifiés.
  Contactez les prestataires directement par téléphone ou utilisez la fonctionnalité de chat sécurisé
  pour réserver votre location en toute confiance.`;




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
        "name": displayCity,
        "item": `https://rents.ma/fr/${city}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": translatedCategory,
        "item": `https://rents.ma/fr/${city}/${category}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/fr/${city}/${category}/${type}`
      },

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}/${category}/${type}?page=1`;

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
          id="type-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: `${translatedCategory} à louer à ${displayCity} | RENTS.ma`,
              url: `https://rents.ma/fr/${city}/${category}/${type}`,
              description: `Explorez les meilleures locations de ${translatedCategory} à ${displayCity}. Découvrez des annonces fiables et des fournisseurs sur RENTS.ma.`,

            }),
          }}
        />
        {/* Render Type-Specific Content */}




          {/* Breadcrumb Structured Data */}
          <Script
            type="application/ld+json"
            id="breadcrumb-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(breadcrumbSchema),
            }}
          />



        <HomeViewType listingData={listingData} params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
      </MainLayout>
    );

    } catch (error) {
      console.error('Error fetching Listing data:', error);


      return <HomeViewType params={params} listingData={null} />;
  }


};




HomeTypePage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,

  }).isRequired,
};

