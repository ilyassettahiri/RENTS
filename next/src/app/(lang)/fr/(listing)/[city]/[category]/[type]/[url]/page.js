import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';

import ListingView from 'src/sections/listing-page/listing-view';
import PropTypes from 'prop-types';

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

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}

const categoryTranslationsFr = {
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

const translateCategoryToFr = (category) => categoryTranslationsFr[category] || category;

/**
 * Fetches listing data from the API.
 * This function is called in generateMetadata and the Page component.
 * Next.js automatically deduplicates the fetch request.
 */
async function getListingData(category, url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/listings/${category}/${url}`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const res = await fetch(listingEndpoint, {
      method: 'GET',
      headers,
      next: { revalidate: 3600 }, // Cache data for 1 hour
    });

    if (!res.ok) {
      return null;
    }
    return res.json();
  } catch (error) {
    console.error('Failed to fetch listing data:', error);
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { category, type, city, url } = params;

  // Call the single, deduplicated fetch function
  const listingData = await getListingData(category, url);

  const translatedCategory = translateCategoryToFr(category);
  const displayCity = city === 'morocco' ? 'tout le Maroc' : city;

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Meilleur ${translatedCategory} à louer à ${displayCity}`;
  let listingDescription = `Découvrez cet exclusif ${translatedCategory} à louer à ${displayCity} sur Rents.ma, la plus grande place de marché de location au Maroc.`;

  if (listingData?.data?.attributes) {
    const attributes = listingData.data.attributes;
    listingTitle = attributes.title || listingTitle;
    const plainDescription = stripHtmlTags(attributes.description || '');
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;
    if (attributes.picture) {
      listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}`;
    }
  }

  return {
    title: `${listingTitle}`,
    description: `${listingDescription}`,
    keywords: `Locations de ${translatedCategory} à ${displayCity}, ${translatedCategory} à louer à ${displayCity}, Meilleures locations de ${translatedCategory} à ${displayCity}`,
    openGraph: {
      type: 'article',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
      title: `${listingTitle}`,
      description: `${listingDescription}`,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: `Location de ${translatedCategory} à ${displayCity} – Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${listingTitle}`,
      description: `${listingDescription}`,
      image: listingPicture,
    },
    alternates: {
      canonical: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}/${type}/${url}`,
        ar: `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
        fr: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
      },
    },
  };
}

export default async function ListingPage({ params }) {
  const { city, category, type, url } = params;

  // This call will be automatically deduplicated by Next.js
  const listingData = await getListingData(category, url);

  if (!listingData || !listingData.data) {
    notFound();
  }

  const attributes = listingData.data.attributes;
  const translatedCategory = translateCategoryToFr(category);
  const displayCity = city === 'morocco' ? 'tout le Maroc' : city;

  // --- Start of JSON-LD Schema Generation ---
  const listingTitle = attributes.title || '';
  const price = attributes.price || '';
  const description = attributes.description || '';
  const picture = attributes.picture || '/android-chrome-512x512.png';
  const priceValidUntil = attributes.enddate || '2026-12-31';
  const reviewsArray = attributes.reviewslistings || [];

  const reviewObjects = reviewsArray.map((review) => ({
    "@type": "Review",
    "author": review.name,
    "datePublished": review.created_at,
    "reviewBody": review.message,
    "reviewRating": {
      "@type": "Rating",
      "ratingValue": review.rating,
      "bestRating": "5",
      "worstRating": "0",
    },
  }));

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listingTitle,
    image: `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${picture}`,
    description: stripHtmlTags(description),
    sku: listingData.data.id,
    brand: { '@type': 'Brand', name: 'RENTS.ma' },
    offers: {
      '@type': 'Offer',
      url: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
      priceCurrency: 'MAD',
      price,
      priceValidUntil,
      availability: 'http://schema.org/InStock',
      hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', url: 'https://rents.ma/privacy-policy' },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressLocality: attributes.city || '',
          addressCountry: attributes.country || '',
          postalCode: attributes.zip || '',
        },
      },
    },
    aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.9', reviewCount: '1778' },
    review: reviewObjects,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://rents.ma/fr' },
      { '@type': 'ListItem', position: 2, name: displayCity, item: `https://rents.ma/fr/${city}` },
      { '@type': 'ListItem', position: 3, name: translatedCategory, item: `https://rents.ma/fr/${city}/${category}` },
      { '@type': 'ListItem', position: 4, name: type, item: `https://rents.ma/fr/${city}/${category}/${type}` },
      { '@type': 'ListItem', position: 5, name: listingTitle, item: `https://rents.ma/fr/${city}/${category}/${type}/${url}` },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: attributes.seller?.name || 'RENTS.ma',
    address: {
      '@type': 'PostalAddress',
      streetAddress: attributes.address || 'Adresse non fournie',
      addressLocality: attributes.city || city,
      addressRegion: attributes.city || '',
      postalCode: attributes.zip || 'Code postal non fourni',
      addressCountry: attributes.country || 'MA',
    },
    url: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
    telephone: attributes.phone ? `+212${attributes.phone}` : '',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: 'Combien ça coûte ?', acceptedAnswer: { '@type': 'Answer', text: `Le prix est de ${price} MAD par jour.` } },
      { '@type': 'Question', name: `Où se trouve ce ${translatedCategory} ?`, acceptedAnswer: { '@type': 'Answer', text: `Ce ${translatedCategory} est disponible à ${displayCity}.` } },
    ],
  };
  // --- End of JSON-LD Schema Generation ---

  const seoTitleH2 = `Location de ${translatedCategory} à ${displayCity} – pas chère`;
  const seoH3 = `Vous cherchez un ${translatedCategory} à louer à ${displayCity}? Découvrez "${listingTitle}" sur Rents.ma.`;

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      <Script id="product-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Script id="local-business-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <Script id="faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <article style={visuallyHidden}>
        <h1>{listingTitle}</h1>
        <h2>{seoTitleH2}</h2>
        <h3>{seoH3}</h3>
        <p>{stripHtmlTags(description)}</p>
      </article>

      <section style={visuallyHidden}>
        <h4>Questions fréquentes</h4>
        <div>
          <h5>Combien ça coûte ?</h5>
          <p>Le prix est de {price} MAD par jour.</p>
        </div>
        <div>
          <h5>Où se trouve ce {translatedCategory} ?</h5>
          <p>Ce {translatedCategory} est disponible à {displayCity}.</p>
        </div>
      </section>

      <ListingView params={params} listingData={listingData} />
    </MainLayout>
  );
}

ListingPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};
