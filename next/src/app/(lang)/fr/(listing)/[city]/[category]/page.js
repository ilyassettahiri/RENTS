import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';
import Typography from '@mui/material/Typography';


import HomeViewCategory from 'src/sections/home/home-view-category';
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




const pluralCategoryMap = {
  car:               'cars',
  villa:             'villas',
  apartment:         'apartments',
  house:             'houses',
  office:            'offices',
  motorcycle:        'motorcycles',
  surf:              'surf',
  transportation:    'transportation',
  bicycle:           'bicycles',
  boat:              'boats',
  'airport-taxi':    'airport-taxis',
  riad:              'riads',
  scooter:           'scooters',
  diving:            'diving',
  truck:             'trucks',
  caravan:           'caravans',
  clothing:          'clothes',
  engin:             'engins',
  drone:             'drones',
  'electrical-tool': 'electrical-tools',
  football:          'football',
  tennis:            'tennis',
  furniture:         'furniture',
  gaming:            'gaming',
  golf:              'golf',
  'home-appliance':  'home-appliances',
  jewelry:           'jewelry',
  ladder:            'ladders',
  lighting:          'lighting',
  book:              'books',
  shop:              'shops',
  'mechanical-tool': 'mechanical-tools',
  boxing:            'boxing',
  camera:            'cameras',
  tent:              'tents',
  land:              'lands',
  audio:             'audio',
  tablet:            'tablets',
  laptop:            'laptops',
  'sound-system':    'sound-systems',
  router:            'routers',
  charger:           'chargers',
  gym:               'gym',
  'musical-instrument': 'musical',
  'power-tool':      'power-tools',
  'pressure-washer': 'pressure-washers',
  printer:           'printers',
  hunting:           'hunting',
  billiard:          'billiard',
};




const translateCategoryToAr = (category) => categoryTranslationsAr[category] || category;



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
      description,
      currency,
    } = listing.attributes;

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title,
        "description": description,
        "image": picture ? imageBaseUrl + picture : null,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "MAD",
          "price": price,
          "availability": "https://schema.org/InStock",
          "url": `https://rents.ma/fr/${city}/${category}/${category}-for-rent/${url}`
        },
        "url": `https://rents.ma/fr/${city}/${category}/${category}-for-rent/${url}`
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
  const raw = params.category;
  const singular = raw.replace(/-rentals$/, '');


  const category = pluralCategoryMap[singular];

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

  return {
    title: `Location de ${translatedCategory} à ${displayCity} | Rents.ma`,
    description: `Location de ${translatedCategory} à ${displayCity} sur Rents.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent à ${displayCity}.`,
    keywords: `Locations de ${translatedCategory} à ${displayCity}, ${translatedCategory} à louer à ${displayCity}, Meilleures locations de ${translatedCategory} à ${displayCity}, Locations de confiance de ${translatedCategory} à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}/${singular}-rentals`,
      title: `Location de ${translatedCategory} à ${displayCity} – Rents.ma`,
      description: `Location de ${translatedCategory} à ${displayCity} sur Rents.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent à ${displayCity}.`,
      images: [
        {
          url: categoryImage, // Replace with a category-specific or generic image
          width: 1200,
          height: 630,
          alt: `Location de ${translatedCategory} à ${displayCity} – Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Location de ${translatedCategory} à ${displayCity} – Rents.ma`,
      description: `Location de ${translatedCategory} à ${displayCity} sur Rents.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent à ${displayCity}.`,
      image: categoryImage, // Replace with a category-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/fr/${city}/${singular}-rentals`,
      languages: {
        en: `https://rents.ma/en/${city}/${singular}-for-rentals`,
        ar: `https://rents.ma/ar/${city}/${singular}-for-rentals`,
        fr: `https://rents.ma/fr/${city}/${singular}-for-rentals`,
      },
    },
  };
}





export default async function HomeCategoryPage  ({ params })  {
  const { city } = params;
  const raw = params.category;
  const singular = raw.replace(/-rentals$/, '');


  const category = pluralCategoryMap[singular];


  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;


  const seoTitle = `Location de ${translatedCategory} à ${displayCity} – Rents.ma`;
  const seoDescription = `Location de ${translatedCategory} à ${displayCity} sur Rents.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent à ${displayCity}.`;

  const seoH3 = `Offres de location de ${translatedCategory} abordables près de chez vous à ${displayCity}`;


  const seoPagedetail = `
    Trouver et réserver ${translatedCategory} à ${displayCity} n’a jamais été aussi simple grâce à Rents.ma, la plateforme de référence qui met en relation locataires et prestataires de confiance dans toutes les régions du Maroc.
    Que vous soyez un résident à la recherche d’un week-end détente ou un visiteur désireux d’explorer ${displayCity}, saisissez simplement votre destination dans la barre de recherche, sélectionnez la catégorie « ${translatedCategory} » et découvrez des centaines d’annonces adaptées à vos besoins.
    Notre interface intuitive vous permet de filtrer vos résultats par fourchette de prix, dates de disponibilité, note du prestataire, avis clients, équipements inclus, type de carburant, capacité d’accueil, surface, et bien d’autres critères spécifiques à la location de ${translatedCategory}.
    Chaque fiche annonce est enrichie de photos haute résolution et d’une description détaillée : caractéristiques techniques, options de confort, politique de nettoyage, modalités d’annulation, et conditions de dépôt de garantie sont clairement indiquées.
    Une fois votre ${translatedCategory} idéal repéré, accédez à son calendrier de disponibilité en temps réel et visualisez le détail des tarifs jour par jour, y compris les éventuels frais supplémentaires.
    Notre moteur de réservation sécurisé vous guide étape par étape : choisissez la durée de location, ajoutez vos options (assurance tous risques, GPS, siège bébé, services de ménage, équipements spécialisés), puis validez en quelques clics avec votre pièce d’identité ou permis de conduire.
    Rents.ma propose plusieurs moyens de paiement : cartes bancaires, virements, portefeuilles électroniques, et même paiement à la livraison dans certaines villes, pour vous offrir une flexibilité maximale.
    Après confirmation, vous recevez immédiatement un e-mail et un SMS contenant votre numéro de réservation, les instructions de prise en charge et les coordonnées directes du prestataire.
    Le jour J, présentez votre confirmation et vos documents sur le lieu de retrait ou optez pour la livraison à domicile si cette option est disponible.
    Avant de partir, effectuez ensemble l’état des lieux de votre ${translatedCategory} pour préciser toute éventuelle anomalie et éviter les litiges ultérieurs.
    Gardez l’esprit serein grâce à notre assistance 24/7 : dépannage, remplacement d’urgence ou simple conseil, notre équipe est à votre écoute à tout moment.
    À la fin de votre période de location, coordonnez le retour via notre messagerie sécurisée : restitution à l’emplacement initial, dépôt dans un parking dédié, ou collecte par le prestataire selon vos préférences.
    Vous récupérez votre dépôt de garantie sous 48 heures après contrôle satisfaisant de l’état du ${translatedCategory}.
    Besoin de prolonger votre séjour ? Connectez-vous à votre compte Rents.ma, accédez à vos réservations actives et envoyez une demande d’extension : la plupart des prestataires répondent en quelques heures.
    À l’issue de chaque location, partagez votre expérience et consultez les évaluations des autres utilisateurs pour garantir une transparence et une qualité de service optimales.
    Pour les professionnels et les contrats longue durée, Rents.ma propose des offres sur mesure : tarifs négociés, conditions flexibles, gestion dédiée et packs tout inclus (assurance, maintenance, support).
    Notre rubrique “Offres écoresponsables” met en avant les véhicules électriques, hybrides et les logements équipés de panneaux solaires pour répondre à vos engagements environnementaux.
    Profitez également de promotions saisonnières et d’un programme de fidélité qui récompense chaque réservation.
    En résumé, Rents.ma vous offre une solution complète et fiable pour louer un(e) ${translatedCategory} à ${displayCity}, de la recherche initiale jusqu’au retour, avec un service client réactif et des prestataires rigoureusement sélectionnés.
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
        "item": `https://rents.ma/fr/${city}/${singular}-rentals`
      },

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

    const itemListStructuredData = generateItemListStructuredData(listingData, city);

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": `Comment réserver une location de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Recherchez les ${translatedCategory} disponibles à ${displayCity}, sélectionnez vos dates, choisissez les options (assurance, GPS, etc.), puis effectuez le paiement. Vous recevrez une confirmation instantanée par email et SMS.`
          }
        },
        {
          "@type": "Question",
          "name": `Quels documents dois-je fournir pour louer un(e) ${translatedCategory} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Vous devez présenter un permis de conduire valide (pour les véhicules) ou une pièce d’identité, ainsi qu’une carte bancaire pour le dépôt de garantie. Certains prestataires peuvent demander une preuve de domicile ou une pièce d’identité supplémentaire.`
          }
        },
        {
          "@type": "Question",
          "name": `Puis-je prolonger ma location de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Oui : connectez-vous à votre compte Rents.ma, accédez à vos réservations actives et soumettez une demande de prolongation. La plupart des prestataires répondent en quelques heures et ajustent votre réservation automatiquement.`
          }
        },
        {
          "@type": "Question",
          "name": `Combien de temps à l’avance puis-je réserver une location de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Vous pouvez réserver jusqu’à 12 mois à l’avance sur Rents.ma. En haute saison à ${displayCity}, nous recommandons de réserver au moins deux semaines avant pour obtenir les meilleures offres.`
          }
        },
        {
          "@type": "Question",
          "name": `Quels moyens de paiement sont acceptés pour les locations de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Nous acceptons les principales cartes bancaires, virements, portefeuilles numériques (PayPal, Apple Pay) et, selon la disponibilité, le paiement à la livraison. Toutes les options s’affichent lors du paiement.`
          }
        },
        {
          "@type": "Question",
          "name": `Une caution est-elle requise pour les locations de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Oui. Une caution remboursable est préautorisée sur votre carte ou collectée en espèces au retrait. Une fois le bien rendue en bon état, la caution est libérée sous 48 heures ouvrées.`
          }
        },
        {
          "@type": "Question",
          "name": `Quelle est la politique d’annulation et de remboursement pour les locations de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `L’annulation est gratuite jusqu’à 48 heures avant le retrait. Au-delà, des frais de 20 % s’appliquent. Les remboursements sont traités sur le mode de paiement d’origine sous 5–7 jours ouvrés.`
          }
        },
        {
          "@type": "Question",
          "name": `Puis-je récupérer et restituer ma ${translatedCategory} à des emplacements différents à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Les locations aller simple sont possibles chez de nombreux prestataires : sélectionnez une ville de restitution différente dans les filtres. Des frais peuvent s’appliquer selon le prestataire.`
          }
        },
        {
          "@type": "Question",
          "name": `Y a-t-il des restrictions d’âge pour la location de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `L’âge minimum est généralement de 21 ans pour les véhicules (25 ans chez certains prestataires). Les règles peuvent varier pour le matériel : consultez les exigences de chaque annonce.`
          }
        },
        {
          "@type": "Question",
          "name": `L’assurance est-elle incluse avec ma location de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Une assurance de base est incluse. Vous pouvez souscrire un pack tous risques (collision, vol, responsabilité) lors du paiement pour une couverture étendue.`
          }
        },
        {
          "@type": "Question",
          "name": `Puis-je ajouter des conducteurs supplémentaires à ma location de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Oui. Après réservation, allez dans « Mes réservations », sélectionnez celle concernée, puis « Ajouter un conducteur ». Des frais journaliers sont parfois appliqués.`
          }
        },
        {
          "@type": "Question",
          "name": `Quelles sont les politiques de carburant et de nettoyage pour les locations de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Les véhicules doivent être rendus avec le même niveau de carburant. Des frais de nettoyage peuvent être facturés si le bien est rendu très sale. Le matériel doit être restitué en bon état.`
          }
        },
        {
          "@type": "Question",
          "name": `Que faire si ma ${translatedCategory} tombe en panne pendant ma location à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Tous les prestataires offrent une assistance 24/7 ou un remplacement. Contactez le numéro d’urgence indiqué dans votre SMS de confirmation ou depuis votre tableau de bord.`
          }
        },
        {
          "@type": "Question",
          "name": `Les prestataires à ${displayCity} proposent-ils la livraison et la récupération de ${translatedCategory} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Beaucoup proposent la livraison à votre hôtel ou domicile avec ou sans frais. Activez le filtre « Livraison & Récupération » pour comparer les offres.`
          }
        },
        {
          "@type": "Question",
          "name": `Comment laisser un avis après ma location de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `À la fin de votre location, vous recevrez un email pour laisser un avis. Vous pouvez aussi vous rendre dans « Mes réservations » et cliquer sur « Laisser un avis ».`
          }
        },
        {
          "@type": "Question",
          "name": `Y a-t-il des formules groupe ou des forfaits entreprise pour les locations de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Oui : soumettez une demande via la page « Business Rentals ». Vous recevrez un devis personnalisé, des tarifs de groupe et un support dédié sous 24 heures.`
          }
        },
        {
          "@type": "Question",
          "name": `Puis-je filtrer les ${translatedCategory} éco-responsables à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Oui : activez le filtre « Éco-Responsable » pour afficher les options électriques, hybrides et à faible émission avec disponibilité et tarifs en temps réel.`
          }
        },
        {
          "@type": "Question",
          "name": `Comment fonctionnent les programmes de fidélité et les promotions sur Rents.ma ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Gagnez des points à chaque réservation et échangez-les contre des remises. Consultez la section « Récompenses » pour les promotions saisonnières, offres parrainage et avantages exclusifs.`
          }
        },
        {
          "@type": "Question",
          "name": `Que faire si je dois modifier ou annuler ma réservation de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Connectez-vous, allez dans « Mes réservations » puis choisissez « Modifier » ou « Annuler ». Le système affichera les frais éventuels et le montant remboursé avant confirmation.`
          }
        }
      ]
    };


    return (
      <MainLayout headerOnDark headerColor="white">
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="category-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: `Locations de ${translatedCategory} à ${displayCity} | Rents.ma`,
              url: `https://rents.ma/fr/${city}/${category}-rentals`,
              description: `Location de ${translatedCategory} à ${displayCity} sur Rents.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent à ${displayCity}.`,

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


          <Script
            type="application/ld+json"
            id="itemlist-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(itemListStructuredData),
            }}
          />


          <Script
            type="application/ld+json"
            id="faq-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(faqSchema)
            }}
          />




          <Typography component="h1" sx={visuallyHidden}> {seoTitle}</Typography>

          <Typography component="h2" sx={visuallyHidden}> {seoDescription}</Typography>

          <Typography component="h3" sx={visuallyHidden}> {seoH3}</Typography>


          <Typography component="p" sx={visuallyHidden}> {seoPagedetail}</Typography>




        {/* Render Category-Specific Content */}
        <HomeViewCategory listingData={listingData} params={params} category={category} />
      </MainLayout>
    );

      } catch (error) {
        console.error('Error fetching Listing data:', error);


        return <HomeViewCategory params={params} listingData={null} category={category} />;
  }
};

HomeCategoryPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,


  }).isRequired,
};

