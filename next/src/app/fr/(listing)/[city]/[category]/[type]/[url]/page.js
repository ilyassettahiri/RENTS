import MainLayout from 'src/layouts/main';


import axios from 'axios';

import Script from 'next/script';
import { cookies } from 'next/headers';

import ListingView from 'src/sections/listing-page/listing-view';
import PropTypes from 'prop-types';

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}


const categoryTranslationsAr = {
  activities: 'أنشطة',
  apartments: 'شقق',
  cars: 'سيارات',
  motorcycles: 'دراجات نارية',
  surf: 'ركوب الأمواج',
  transportation: 'نقل',
  offices: 'مكاتب',
  engins: 'محركات',
  bicycles: 'دراجات هوائية',
  villas: 'فيلات',
  boats: 'قوارب',
  'airport-taxis': 'سيارات الأجرة للمطار',
  riads: 'رياضات',
  scooters: 'سكوترات',
  diving: 'الغوص',
  trucks: 'شاحنات',
  caravans: 'مقطورات',
  clothes: 'ملابس',
  drones: 'طائرات بدون طيار',
  eclairage: 'إضاءة',
  'electrical-tools': 'أدوات كهربائية',
  football: 'كرة القدم',
  tennis: 'التنس',
  furniture: 'أثاث',
  gaming: 'الألعاب',
  golf: 'الجولف',
  'home-appliances': 'الأجهزة المنزلية',
  jewelry: 'مجوهرات',
  ladders: 'سلالم',
  lighting: 'إضاءة',
  books: 'كتب',
  shops: 'متاجر',
  houses: 'منازل',
  'mechanical-tools': 'أدوات ميكانيكية',
  mobilier: 'أثاث',
  boxing: 'ملاكمة',
  cameras: 'كاميرات',
  tents: 'خيام',
  lands: 'أراضٍ',
  audio: 'صوتيات',
  tablets: 'أجهزة لوحية',
  laptops: 'أجهزة كمبيوتر محمولة',
  'sound-systems': 'أنظمة الصوت',
  routers: 'أجهزة التوجيه',
  chargers: 'شواحن',
  gym: 'صالة رياضية',
  musical: 'موسيقى',
  photography: 'تصوير',
  'power-tools': 'أدوات كهربائية',
  'pressure-washers': 'غسالات الضغط',
  printers: 'طابعات',
  hunting: 'صيد',
  billiard: 'بلياردو',
};

const translateCategoryToAr = (category) => {
  return categoryTranslationsAr[category] || category; // Return translation or the original value if not found
};


export async function generateMetadata({ params }) {
  const { category, type, city, url } = params;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/listings/${category}/${url}`;
  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image
  let listingTitle = `Best ${translatedCategory} for Rent in ${city} - ${translatedCategory} Available`; // Default title
  let listingDescription = `Discover this exclusive ${translatedCategory} (${translatedCategory}) for rent in ${city}. Explore details, pricing, and connect with trusted providers on RENTS.ma.`; // Default description

  try {
    // Fetch the listing data
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    const listingData = response.data;
    listingTitle = listingData?.data?.attributes?.title || listingTitle;
    const rawDescription = listingData?.data?.attributes?.description || '';
    const plainDescription = stripHtmlTags(rawDescription); // Remove HTML tags
    listingDescription = plainDescription.substring(0, 300).trim() || listingDescription; // First 300 characters

    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${listingData?.data?.attributes?.picture || '/favicon/android-chrome-512x512.png'}`;
  } catch (error) {
    console.error('Error fetching listing data for metadata:', error);
  }



  return {

    title: `${listingTitle} | RENTS.ma`,
    description: listingDescription,
    keywords: `${translatedCategory} à louer à ${city}, ${city} ${translatedCategory} en location, Meilleur ${translatedCategory} à ${city}, Fournisseurs fiables de ${translatedCategory} à ${city}`,
    openGraph: {
      type: 'article',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,

      title: `${listingTitle} | RENTS.ma`,
      description: listingDescription,
      images: [
        {
          url: listingPicture, // Replace with listing-specific or generic image
          width: 1200,
          height: 630,
          alt: `Meilleur ${translatedCategory} à louer à ${city} - ${translatedCategory}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | RENTS.ma`,
      description: listingDescription,

      image: listingPicture, // Replace with listing-specific or generic image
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
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/listings/${params.category}/${params.url}`;
  const { city, category, type, url } = params;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation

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
      <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="listing-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: `${translatedCategory} à louer - ${translatedCategory} à ${city}`,
              url: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
              description: `Découvrez ce ${translatedCategory} exclusif (${translatedCategory}) en location à ${city} sur RENTS.ma.`,
              brand: {
                "@type": "Brand",
                name: "RENTS.ma",
              },
              offers: {
                "@type": "Offer",
                url: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
                priceCurrency: "MAD", // Replace with the actual currency if needed
                price: listingData.data?.attributes?.price || "Contactez pour le prix",
                availability: "http://schema.org/InStock",
              },
            }),
          }}
        />
        {/* Render Listing Content */}
        <ListingView params={params} listingData={listingData} />
      </MainLayout>
    );


  } catch (error) {
    console.error('Error fetching Listing data:', error);


    return <ListingView params={params} listingData={null} />;
  }
}




ListingPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,


  }).isRequired,
};
