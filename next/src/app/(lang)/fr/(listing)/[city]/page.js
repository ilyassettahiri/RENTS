import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import HomeViewCity from 'src/sections/home/home-view-city';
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

const categories = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'car', label: 'Car' },
  { value: 'motorcycle', label: 'Motorcycle' },
  { value: 'surf', label: 'Surf' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'office', label: 'Office' },
  { value: 'engin', label: 'Engin' },
  { value: 'bicycle', label: 'Bicycle' },
  { value: 'villa', label: 'Villa' },
  { value: 'boat', label: 'Boat' },
  { value: 'airport-taxi', label: 'Airport Taxi' },
  { value: 'riad', label: 'Riad' },
  { value: 'scooter', label: 'Scooter' },
  { value: 'diving', label: 'Diving' },
  { value: 'truck', label: 'Truck' },
  { value: 'caravan', label: 'Caravan' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'drone', label: 'Drone' },
  { value: 'electrical-tool', label: 'Electrical Tool' },
  { value: 'football', label: 'Football' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'golf', label: 'Golf' },
  { value: 'home-appliance', label: 'Home Appliance' },
  { value: 'jewelry', label: 'Jewelry' },
  { value: 'ladder', label: 'Ladder' },
  { value: 'lighting', label: 'Lighting' },
  { value: 'book', label: 'Book' },
  { value: 'shop', label: 'Shop' },
  { value: 'house', label: 'House' },
  { value: 'mechanical-tool', label: 'Mechanical Tool' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'boxing', label: 'Boxing' },
  { value: 'camera', label: 'Camera' },
  { value: 'tent', label: 'Tent' },
  { value: 'land', label: 'Land' },
  { value: 'audio', label: 'Audio' },
  { value: 'tablet', label: 'Tablet' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'sound-system', label: 'Sound System' },
  { value: 'router', label: 'Router' },
  { value: 'charger', label: 'Charger' },
  { value: 'gym', label: 'Gym' },
  { value: 'musical-instrument', label: 'Musical Instrument' },
  { value: 'power-tool', label: 'Power Tool' },
  { value: 'pressure-washer', label: 'Pressure Washer' },
  { value: 'printer', label: 'Printer' },
  { value: 'hunting', label: 'Hunting' },
  { value: 'billiard', label: 'Billiard' }
];


const generateListItems = (categoriess, city) =>
  categoriess.map((categoryy, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `Locations de ${categoryy.label} à ${city}`, // Adjust this text for each specific language script
    url: `https://rents.ma/fr/${city}/${categoryy.value}-rentals`, // Locale removed
}));

export async function generateMetadata({ params }) {
  const { city } = params;


  return {
    title: `Explorez les locations à ${city} - Voitures, équipements et plus | Rents.ma`,
    description: `Découvrez les meilleures options de location à ${city} avec Rents.ma. Louez des véhicules, outils, électroniques, et plus auprès de fournisseurs de confiance.`,
    keywords: `Locations à ${city}, Locations de voitures à ${city}, Locations d’équipements à ${city}, Outils à louer à ${city}, Électroniques à louer à ${city}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}`,
      title: `Explorez les locations à ${city} - Voitures, équipements et plus | Rents.ma`,
      description: `Découvrez les meilleures options de location à ${city} avec Rents.ma. Louez des véhicules, outils, électroniques, et plus auprès de fournisseurs de confiance.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
          width: 1200,
          height: 630,
          alt: `Explorez les locations à ${city} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Explorez les locations à ${city} - Voitures, équipements et plus | Rents.ma`,
      description: `Découvrez les meilleures options de location à ${city} avec Rents.ma. Louez des véhicules, outils, électroniques, et plus auprès de fournisseurs de confiance.`,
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





export default async function HomeCityPage  ({ params })  {
  const { city } = params;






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
        "name": city,
        "item": `https://rents.ma/fr/${city}`
      },

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}?page=1`;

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




  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        name: `Combien coûtent les locations à ${city} ?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Les tarifs à ${city} varient selon la catégorie : voitures dès 200 MAD/jour, scooters dès 100 MAD/jour, appartements dès 300 MAD/nuit.`
        }
      },
      {
        "@type": "Question",
        name: `Quels documents pour louer à ${city} ?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Une pièce d’identité et un permis de conduire pour les véhicules ; pièce d’identité et dépôt pour les logements.`
        }
      },
      {
        "@type": "Question",
        name: `Où récupérer ma location à ${city} ?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Lieux de retrait selon le prestataire : centre-ville, aéroport ou livraison à votre hébergement.`
        }
      }
    ]
  };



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
              name: `Locations à ${city} | Rents.ma`,
              url: `https://rents.ma/fr/${city}`,
              description: `Trouvez des voitures, outils, électroniques, et plus à louer à ${city}. Fournisseurs de confiance sur Rents.ma.`,
              mainEntity: {
                "@type": "ItemList",

                itemListElement: generateListItems(categories, city),

              },
            }),
          }}
        />



          {/* Breadcrumb Structured Data */}
          <Script
            type="application/ld+json"
            id="breadcrumb-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(breadcrumbSchema),
            }}
          />







            {/* FAQ JSON-LD */}
            <Script type="application/ld+json" id="faq-structured-data"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {/* Hidden SEO & A11y headings */}
            <h1 style={visuallyHidden}>Locations à {city} | Voitures, Appartements, Équipements & Plus</h1>
            <h2 style={visuallyHidden}>Découvrez les meilleures locations à {city}</h2>
            <h3 style={visuallyHidden}>Explorez les meilleures locations à ${city} - Voitures, Outils, Électronique & Plus</h3>
            <h4 style={visuallyHidden}>Desservant {city} et ses alentours</h4>

            {/* Hidden long city description */}
            <p style={visuallyHidden}>{`
              ${city.charAt(0).toUpperCase() + city.slice(1)} est une destination prisée au Maroc, offrant un éventail complet de services de location. Sur Rents.ma, trouvez des locations d'appartements, de voitures, de motos, de surf, de transports de groupe, de bureaux, d'engins, de vélos, de villas et de bateaux à ${city}.
              Les appartements incluent studios traditionnels en médina et lofts modernes à Gueliz. Les voitures vont des citadines économiques aux SUV et voitures de luxe, à partir de 200 MAD/jour. Les motos et scooters offrent liberté et agilité, avec casques et antivols inclus.
              Les locations de surf comprennent planches et équipements, livrés aux plages proches. Les transports de groupe (minibus, autocars) facilitent les événements et excursions. Les bureaux et coworkings à ${city} offrent internet haut débit et salles de réunion.
              Les engins et outils (excavateurs, nettoyeurs, générateurs) sont disponibles pour chantiers et événements. Les vélos et VAE sont parfaits pour explorer la ville et ses environs. Les villas et riads proposent des cours privées, piscines et services de conciergerie.
              Chaque prestataire est vérifié, les calendriers sont en temps réel, les paiements sécurisés et le support multilingue (FR/EN/AR) est disponible. Comparez, réservez et recevez une confirmation instantanée par e-mail et SMS.
              Faites confiance à Rents.ma pour toutes vos locations à ${city} — simple, rapide et fiable.
            `}</p>




        {/* Render City-Specific Content */}
        <HomeViewCity listingData={listingData} params={params} />
      </MainLayout>
    );


      } catch (error) {
        console.error('Error fetching Listing data:', error);


        return <HomeViewCity params={params} listingData={null} />;
  }
};




HomeCityPage.propTypes = {
  params: PropTypes.shape({

    city: PropTypes.string.isRequired,


  }).isRequired,
};

