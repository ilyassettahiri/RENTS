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
    keywords: `${translatedCategory} للإيجار في ${city}, ${city} ${translatedCategory} للإيجار, أفضل ${translatedCategory} في ${city}, مزودين موثوقين ${translatedCategory} في ${city}`,
    openGraph: {
      type: 'article',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
      title: `${listingTitle} | RENTS.ma`,
      description: listingDescription,
      images: [
        {
          url: listingPicture, // استبدل بصورة خاصة بالقائمة إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `أفضل ${category} للإيجار في ${city} - ${translatedCategory}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | RENTS.ma`,
      description: listingDescription,

      image: listingPicture, // استبدل بصورة خاصة بالقائمة إذا كانت متوفرة
    },
    alternates: {
      canonical: `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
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

  const authToken = cookies().get('authToken')?.value;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation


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
        {/* بيانات منظمة خاصة بالقائمة */}
        <Script
          type="application/ld+json"
          id="listing-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: `${translatedCategory} للإيجار - ${translatedCategory} في ${city}`,
              url: `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
              description: `اكتشف هذا العرض الحصري لـ ${translatedCategory} (${translatedCategory}) للإيجار في ${city} عبر RENTS.ma.`,
              brand: {
                "@type": "Brand",
                name: "RENTS.ma",
              },
              offers: {
                "@type": "Offer",
                url: `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
                priceCurrency: "MAD", // استبدل بالعملة الفعلية إذا لزم الأمر
                price: listingData.data?.attributes?.price || "اتصل للسعر",
                availability: "http://schema.org/InStock",
              },
            }),
          }}
        />
        {/* عرض محتوى القائمة */}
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
