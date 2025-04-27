import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import HomeViewCategory from 'src/sections/home/home-view-category';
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
  tours: 'visites',
  'power-tools': 'Outils électriques',
  'pressure-washers': 'Nettoyeurs haute pression',
  printers: 'Imprimantes',
  hunting: 'Chasse',
  billiard: 'Billard',
};


const seoCategoryMap = {
  villas:          'Villa',
  cars:            'Car',
  apartments:      'Apartment',
  motorcycles:     'Motorcycle',
  surf:            'Surf',
  transportation:  'Transportation',
  bicycles:        'Bicycle',
  boats:           'Boat',
  'airport-taxis': 'Airport taxi',
  riads:           'Riad',
  scooters:        'Scooter',
  diving:          'Diving',
  trucks:          'Truck',
  caravans:        'Caravan',
  clothes:         'Clothing',
  engins:          'Engin',
  drones:          'Drone',
  offices:         'Office',
  'electrical-tools': 'Electrical tool',
  football:        'Football',
  tennis:          'Tennis',
  furniture:       'Furniture',
  gaming:          'Gaming',
  golf:            'Golf',
  'home-appliances': 'Home appliance',
  jewelry:         'Jewelry',
  ladders:         'Ladder',
  lighting:        'Lighting',
  books:           'Book',
  shops:           'Shop',
  houses:          'House',
  'mechanical-tools': 'Mechanical tool',
  boxing:          'Boxing',
  cameras:         'Camera',
  tents:           'Tent',
  lands:           'Land',
  audio:           'Audio',
  tablets:         'Tablet',
  laptops:         'Laptop',
  'sound-systems': 'Sound system',
  routers:         'Router',
  chargers:        'Charger',
  gym:             'Gym',
  musical:         'Musical instrument',
  'power-tools':   'Power tool',
  'pressure-washers': 'Pressure washer',
  printers:        'Printer',
  hunting:         'Hunting',
  billiard:        'Billiard',
};


const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')       // spaces → dashes
    .replace(/[^\w-]/g, '');    // keep only letters/numbers/dashes

// Build inverse map: "singular-rentals" -> plural key
const rentalsToPlural = Object.fromEntries(
  Object.entries(seoCategoryMap).map(
    ([plural, singular]) => [
      `${slugify(singular)}-rentals`, // slugified singular + suffix
      plural
    ]
  )
);

function normalizeCategory(slug) {
  if (slug.endsWith('-for-rent')) {
    return slug.replace(/-for-rent$/, '');
  }
  if (slug.endsWith('-rentals')) {
    return rentalsToPlural[slug] || slug.replace(/-rentals$/, '');
  }
  return slug;
}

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
          "url": `https://rents.ma/fr/${city}/${category}/${url}`
        },
        "url": `https://rents.ma/fr/${city}/${category}/${url}`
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
  const category = normalizeCategory(raw);

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;

  return {
    title: `Location de ${translatedCategory} à ${displayCity} | Rents.ma`,
    description: `Location de ${translatedCategory} à ${displayCity} sur Rents.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent à ${displayCity}.`,
    keywords: `Locations de ${translatedCategory} à ${displayCity}, ${translatedCategory} à louer à ${displayCity}, Meilleures locations de ${translatedCategory} à ${displayCity}, Locations de confiance de ${translatedCategory} à ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}/${category}-for-rent`,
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
      canonical: `https://rents.ma/fr/${city}/${category}-for-rent`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}-for-rent`,
        ar: `https://rents.ma/ar/${city}/${category}-for-rent`,
        fr: `https://rents.ma/fr/${city}/${category}-for-rent`,
      },
    },
  };
}





export default async function HomeCategoryPage  ({ params })  {
  const { city } = params;
  const raw = params.category;
  const category = normalizeCategory(raw);

  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const displayCity = city === 'all-morocco' ? 'tout le maroc' : city;


  const seoTitle = `Location de ${translatedCategory} à ${displayCity} – Rents.ma`;
  const seoDescription = `Location de ${translatedCategory} à ${displayCity} sur Rents.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent à ${displayCity}.`;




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
              url: `https://rents.ma/fr/${city}/${category}-for-rent`,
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



        {/* Render Category-Specific Content */}
        <HomeViewCategory listingData={listingData} params={params} category={category} seoDescription={seoDescription}  seoTitle={seoTitle}/>
      </MainLayout>
    );

      } catch (error) {
        console.error('Error fetching Listing data:', error);


        return <HomeViewCategory params={params} listingData={null} category={category}/>;
  }
};

HomeCategoryPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,


  }).isRequired,
};

