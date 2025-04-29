import MainLayout from 'src/layouts/main';

import axios from 'axios';

import { cookies } from 'next/headers';

import Typography from '@mui/material/Typography';

import HomeViewType from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';

import Script from 'next/script';



const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};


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
  tours: 'visites',
  'power-tools': 'Outils électriques',
  'pressure-washers': 'Nettoyeurs haute pression',
  printers: 'Imprimantes',
  hunting: 'Chasse',
  billiard: 'Billard',
};

const translateCategoryToAr = (category) => categoryTranslationsAr[category] || category;



export async function generateMetadata({ params }) {
  const { city, category, type } = params;

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  return {
    title: `Louez ${translatedCategory} à ${displayCity} - Rents.ma`,
    description: `Explorez les meilleures annonces de location de ${translatedCategory} à ${displayCity} sur Rents.ma. Trouvez des options de qualité et des fournisseurs de confiance pour répondre à vos besoins à ${displayCity}.`,
    keywords: `Locations de ${translatedCategory} à ${displayCity}, ${displayCity} ${translatedCategory} à louer, Meilleures locations de ${translatedCategory} à ${displayCity}, Locations de ${translatedCategory} fiables à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}/${category}/${type}`,
      title: `Louez ${translatedCategory} à ${displayCity} - Rents.ma`,
      description: `Explorez des annonces fiables pour la location de ${translatedCategory} à ${displayCity}. Trouvez des options de qualité auprès de fournisseurs de confiance sur Rents.ma.`,
      images: [
        {
          url: categoryImage, // Replace with a type-specific or generic image
          width: 1200,
          height: 630,
          alt: `Louez ${translatedCategory} à ${displayCity} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Louez ${translatedCategory} à ${displayCity} - Rents.ma`,
      description: `Découvrez les meilleures options de location de ${translatedCategory} à ${displayCity} sur Rents.ma. Trouvez des annonces de qualité et des fournisseurs fiables à ${displayCity}.`,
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
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  const seoTitle = `Louez ${translatedCategory} à ${displayCity}`;

  const seoDescription = `Trouvez ${translatedCategory} à louer à ${displayCity} - Découvrez une large sélection d'options de location premium sur Rents.ma`;


  const seoH3 = `Offres abordables de ${translatedCategory} à louer à ${displayCity}`;

  // 2) Long paragraph block for SEO
  const seoPagedetail = `
    Parcourez dès maintenant la sélection inégalée de ${translatedCategory} à louer à ${displayCity} sur Rents.ma.
    Filtrez par prix, dates, note du prestataire, équipements et plus encore pour trouver le véhicule ou l'équipement idéal.
    Notre moteur de réservation sécurisé vous guide étape par étape : choisissez vos dates, ajoutez des options (assurance, GPS, siège bébé),
    puis confirmez votre location en quelques clics. Vous recevrez une confirmation instantanée par email et SMS.
    Profitez d’options de paiement flexibles, d’une assistance 24/7 et de prestataires rigoureusement sélectionnés.
    Que ce soit pour un week-end détente ou un séjour longue durée, Rents.ma vous met en relation avec des fournisseurs de confiance
    offrant des services de qualité et des tarifs transparents.
  `;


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


  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": `Comment réserver un(e) ${translatedCategory} à ${displayCity} ?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `Recherchez les ${translatedCategory} disponibles à ${displayCity}, sélectionnez vos dates, ajoutez des options (assurance, GPS, etc.) puis confirmez et payez en ligne. Vous recevrez immédiatement une confirmation par email et SMS.`
        }
      },
      {
        "@type": "Question",
        "name": `Quels documents faut-il fournir pour louer un(e) ${translatedCategory} ?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `Vous devez présenter un permis de conduire valide (pour les véhicules) ou une pièce d’identité, ainsi qu’une carte bancaire pour le dépôt de garantie. Certains prestataires peuvent demander un justificatif de domicile.`
        }
      },
      {
        "@type": "Question",
        "name": `Puis-je prolonger ma location de ${translatedCategory} à ${displayCity} ?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `Oui – connectez-vous à votre compte Rents.ma, accédez à vos réservations actives et envoyez une demande de prolongation. La plupart des prestataires répondent sous quelques heures et ajustent automatiquement votre réservation.`
        }
      }
    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}/${category}?page=1`;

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
              name: `${translatedCategory} à louer à ${displayCity} | Rents.ma`,
              url: `https://rents.ma/fr/${city}/${category}/${type}`,
              description: `Explorez les meilleures locations de ${translatedCategory} à ${displayCity}. Découvrez des annonces fiables et des fournisseurs sur Rents.ma.`,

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

          <Script
            type="application/ld+json"
            id="faq-fr-jsonld"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(faqSchema)
            }}
          />



          <Typography component="h1" sx={visuallyHidden}> {seoTitle}</Typography>

          <Typography component="h2" sx={visuallyHidden}> {seoDescription}</Typography>

          <Typography component="h3" sx={visuallyHidden}> {seoH3}</Typography>


          <Typography component="p" sx={visuallyHidden}> {seoPagedetail}</Typography>




        <HomeViewType listingData={listingData} params={params} />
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

