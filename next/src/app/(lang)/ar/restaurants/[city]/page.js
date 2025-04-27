import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import RestaurantsListViewCity from 'src/sections/restaurants-list/restaurants-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';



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
      currency,
    } = listing.attributes;

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title,
        "image": picture ? imageBaseUrl + picture : null,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "MAD",
          "price": price,
          "availability": "https://schema.org/InStock",
          "url": `https://rents.ma/ar/restaurants/${city}/${url}`
        },
        "url": `https://rents.ma/ar/restaurants/${city}/${url}`
      }
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": itemList
  };
}



// ----------------------------------------------------------------------
const cities = [
  { value: 'casablanca', label: 'الدار البيضاء' },
  { value: 'marrakech', label: 'مراكش' },
  { value: 'fes', label: 'فاس' },
  { value: 'sale', label: 'سلا' },
  { value: 'tangier', label: 'طنجة' },
  { value: 'rabat', label: 'الرباط' },
  { value: 'meknes', label: 'مكناس' },
  { value: 'oujda', label: 'وجدة' },
  { value: 'kenitra', label: 'القنيطرة' },
  { value: 'agadir', label: 'أكادير' },
  { value: 'tetouan', label: 'تطوان' },
  { value: 'safi', label: 'آسفي' },
  { value: 'temara', label: 'تمارة' },
  { value: 'inzegan', label: 'إنزكان' },
  { value: 'mohammedia', label: 'المحمدية' },
  { value: 'laayoune', label: 'العيون' },
  { value: 'khouribga', label: 'خريبكة' },
  { value: 'beni-mellal', label: 'بني ملال' },
  { value: 'el-jadida', label: 'الجديدة' },
  { value: 'taza', label: 'تازة' },
  { value: 'ait-melloul', label: 'آيت ملول' },
  { value: 'nador', label: 'الناظور' },
  { value: 'settat', label: 'سطات' },
  { value: 'ksar-el-kbir', label: 'القصر الكبير' },
  { value: 'larache', label: 'العرائش' },
  { value: 'khemisset', label: 'الخميسات' },
  { value: 'guelmim', label: 'كلميم' },
  { value: 'berrechid', label: 'برشيد' },
  { value: 'wad-zam', label: 'وادي زم' },
  { value: 'fikih-ben-saleh', label: 'الفقيه بن صالح' },
  { value: 'taourirt', label: 'تاوريرت' },
  { value: 'berkane', label: 'بركان' },
  { value: 'sidi-slimane', label: 'سيدي سليمان' },
  { value: 'errachidia', label: 'الرشيدية' },
  { value: 'sidi-kacem', label: 'سيدي قاسم' },
  { value: 'khenifra', label: 'خنيفرة' },
  { value: 'tifelt', label: 'تيفلت' },
  { value: 'ouarzazate', label: 'ورزازات' },
  { value: 'zagora', label: 'زاكورة' },
  { value: 'taghazout', label: 'تغازوت' },
  { value: 'essaouira', label: 'الصويرة' },
  { value: 'taroudant', label: 'تارودانت' },
  { value: 'el-kelaa-des-sraghna', label: 'قلعة السراغنة' },
  { value: 'oulad-teima', label: 'أولاد تايمة' },
  { value: 'youssoufia', label: 'اليوسفية' },
  { value: 'sefrou', label: 'صفرو' },
  { value: 'ben-guerir', label: 'بن جرير' },
  { value: 'tan-tan', label: 'طانطان' },
  { value: 'ouazzane', label: 'وزان' },
  { value: 'guercif', label: 'جرسيف' },
  { value: 'dakhla', label: 'الداخلة' },
  { value: 'hoceima', label: 'الحسيمة' },
  { value: 'all-morocco', label: 'جميع أنحاء المغرب' },
];

const getCityLabel = (city) => {
  const cityObj = cities.find((c) => c.value === city);
  return cityObj ? cityObj.label : city;
};

export async function generateMetadata({ params }) {
  const { city } = params;
  const cityLabel = getCityLabel(city);

  return {
    title: `أفضل المطاعم في ${cityLabel} - تجربة طعام مميزة على Rents.ma`,
    description: `اكتشف أفضل المطاعم في ${cityLabel} على Rents.ma. استمتع بتجربة طعام فريدة من نوعها مع مطاعم موثوقة تقدم أطباقًا لذيذة ومميزة.`,
    keywords: `مطاعم في ${cityLabel}, أفضل المطاعم في ${cityLabel}, مطاعم موثوقة في ${cityLabel}, تجربة طعام في ${cityLabel}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/restaurants/${city}`,
      title: `أفضل المطاعم في ${cityLabel} - تجربة طعام مميزة على Rents.ma`,
      description: `اكتشف أفضل المطاعم في ${cityLabel}. استمتع بتجربة طعام فريدة مع مطاعم موثوقة تقدم أطباقًا متنوعة.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: `أفضل المطاعم في ${cityLabel} - تجربة طعام مميزة على Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `أفضل المطاعم في ${cityLabel} - تجربة طعام مميزة على Rents.ma`,
      description: `اكتشف أفضل المطاعم في ${cityLabel}. استمتع بتجربة طعام فريدة مع مطاعم موثوقة تقدم أطباقًا متنوعة.`,
      image: '/favicon/android-chrome-512x512.png',
    },
    alternates: {
      canonical: `https://rents.ma/ar/restaurants/${city}`,
      languages: {
        en: `https://rents.ma/en/restaurants/${city}`,
        ar: `https://rents.ma/ar/restaurants/${city}`,
        fr: `https://rents.ma/fr/restaurants/${city}`,
      },
    },
  };
}

export default async function RestaurantsPageCity  ({ params })  {
  const { city } = params;
  const cityLabel = getCityLabel(city);

  const seoTitle = `أفضل المطاعم في ${cityLabel} - تجربة طعام مميزة على Rents.ma`;
  const seoDescription = `اكتشف أفضل المطاعم في ${cityLabel} على Rents.ma. استمتع بتجربة طعام فريدة ومميزة مع مطاعم موثوقة.`;




  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://rents.ma/ar"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "restaurants",
        "item": `https://rents.ma/ar/restaurants`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": cityLabel,
        "item": `https://rents.ma/ar/restaurants/${city}`
      },

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchrestaurant/${city}?page=1`;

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
            <Script
              type="application/ld+json"
              id="restaurants-city-page-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: `أفضل المطاعم في ${cityLabel} | Rents.ma`,
                  url: `https://rents.ma/ar/restaurants/${city}`,
                  description: `اكتشف أفضل المطاعم في ${cityLabel} واستمتع بتجربة طعام مميزة مع مطاعم موثوقة.`,
                }),
              }}
            />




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


            <RestaurantsListViewCity listingData={listingData} params={params} seoDescription={seoDescription} seoTitle={seoTitle} />
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <RestaurantsListViewCity params={params} listingData={null} />;
  }

};

RestaurantsPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};

