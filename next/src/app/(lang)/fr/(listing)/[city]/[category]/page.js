import MainLayout from 'src/layouts/main';
import { cookies } from 'next/headers';
import Typography from '@mui/material/Typography';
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
  bicycles: 'Vélos',
  villas: 'Villas',
  boats: 'Bateaux',
  'airport-taxis': 'Taxis aéroport',
  riads: 'Riads',
  scooters: 'Scooters',
  caravans: 'Caravanes',
  tours: 'visites',
};

const pluralCategoryMap = {
  car:               'cars',
  villa:             'villas',
  apartment:         'apartments',
  motorcycle:        'motorcycles',
  surf:              'surf',
  transportation:    'transportation',
  bicycle:           'bicycles',
  boat:              'boats',
  'airport-taxi':    'airport-taxis',
  riad:              'riads',
  scooter:           'scooters',
  caravan:           'caravans',
};

const translateCategoryToAr = (category) => categoryTranslationsAr[category] || category;

function generateItemListStructuredData(listingData, city) {
  if (!listingData?.data || !Array.isArray(listingData.data)) {
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "itemListElement": []
    };
  }

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  const itemList = listingData.data.map((listing, index) => {
    const attributes = listing?.attributes || {};
    const {
      title = 'Annonce de location',
      category = 'property',
      url = '',
      picture = null,
      price = '0',
      description = '',
    } = attributes;

    const cleanDescription = description ? description.replace(/<\/?[^>]+(>|$)/g, '').substring(0, 150) : '';

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title,
        "description": cleanDescription,
        "image": picture ? `${imageBaseUrl}${picture}` : 'https://rents.ma/android-chrome-512x512.png',
        "offers": {
          "@type": "Offer",
          "priceCurrency": attributes.currency || "MAD",
          "price": String(price),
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

  const category = pluralCategoryMap[singular] || singular;
  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;
  const translatedCategory = translateCategoryToAr(category);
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
          url: categoryImage,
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
      image: categoryImage,
    },
    alternates: {
      canonical: `https://rents.ma/fr/${city}/${singular}-rentals`,
      languages: {
        en: `https://rents.ma/en/${city}/${singular}-rentals`,
        fr: `https://rents.ma/fr/${city}/${singular}-rentals`,
      },
    },
  };
}

export default async function HomeCategoryPage({ params }) {
  const { city } = params;
  const raw = params.category;
  const singular = raw.replace(/-rentals$/, '');

  const category = pluralCategoryMap[singular] || singular;
  const translatedCategory = translateCategoryToAr(category);
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "accueil", "item": "https://rents.ma/fr" },
      { "@type": "ListItem", "position": 2, "name": displayCity, "item": `https://rents.ma/fr/${city}` },
      { "@type": "ListItem", "position": 3, "name": translatedCategory, "item": `https://rents.ma/fr/${city}/${singular}-rentals` },
    ]
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}/${category}?page=1`;
  const authToken = cookies().get('authToken')?.value;

  const fetchOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
    },
  };

  if (authToken) {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = { revalidate: 3600 };
  }

  try {
    const response = await fetch(listingEndpoint, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch dataset: ${response.status}`);
    }

    const listingData = await response.json();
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
            "text": `Vous devez présenter un permis de conduire valide (pour les véhicules) ou une pièce d’identité, ainsi qu’une carte bancaire pour le dépôt de garantie.`
          }
        },
        {
          "@type": "Question",
          "name": `Une caution est-elle requise pour les locations de ${translatedCategory} à ${displayCity} ?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Oui. Une caution remboursable est préautorisée sur votre carte ou collectée en espèces au retrait. Une fois le bien rendu en bon état, la caution est libérée sous 48 heures ouvrées.`
          }
        }
      ]
    };

    return (
      <MainLayout headerOnDark headerColor="white">
        <Script
          type="application/ld+json"
          id="category-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              "@id": `https://rents.ma/fr/${city}/${singular}-rentals/#webpage`,
              name: `Locations de ${translatedCategory} à ${displayCity} | Rents.ma`,
              url: `https://rents.ma/fr/${city}/${singular}-rentals`,
              description: `Location de ${translatedCategory} à ${displayCity} sur Rents.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent à ${displayCity}.`,
            }),
          }}
        />

        <Script id="breadcrumb-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
        <Script id="itemlist-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListStructuredData) }} />
        <Script id="faq-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

        {/* Semantic crawler accessibility container */}
        <h1 style={{ display: 'none' }}>{`Location de ${translatedCategory} à ${displayCity}`}</h1>

        <HomeViewCategory listingData={listingData} params={params} category={category} />
      </MainLayout>
    );

  } catch (error) {
    console.error('Error fetching Listing data:', error);
    return (
      <MainLayout headerOnDark headerColor="white">
        <HomeViewCategory params={params} listingData={null} category={category} />
      </MainLayout>
    );
  }
}

HomeCategoryPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};
