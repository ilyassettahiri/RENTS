import MainLayout from 'src/layouts/main';



import axios from 'axios';

import { cookies } from 'next/headers';


import HomeViewCity from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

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
  { value: 'all-cities', label: 'جميع أنحاء المغرب' },
];

const categories = [

  { value: 'activities', label: 'Activities' },
  { value: 'apartments', label: 'Apartments' },
  { value: 'cars', label: 'Cars' },

  { value: 'motorcycles', label: 'Motorcycles' },

  { value: 'surf', label: 'Surf' },

  { value: 'transportation', label: 'Transportation' },
  { value: 'offices', label: 'Offices' },

  { value: 'engins', label: 'Engins' },


  { value: 'bicycles', label: 'Bicycles' },
  { value: 'villas', label: 'Villas' },

  { value: 'boats', label: 'Boats' },

  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'riads', label: 'Riads' },

  { value: 'scooters', label: 'Scooters' },
  { value: 'diving', label: 'Diving' },
  { value: 'trucks', label: 'Trucks' },
  { value: 'caravans', label: 'Caravans' },

  { value: 'clothes', label: 'Clothes' },

  { value: 'drones', label: 'Drones' },
  { value: 'eclairage', label: 'Eclairage' },
  { value: 'electrical-tools', label: 'Electrical Tools' },
  { value: 'football', label: 'Football' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'golf', label: 'Golf' },
  { value: 'home-appliances', label: 'Home Appliances' },

  { value: 'jewelry', label: 'Jewelry' },
  { value: 'ladders', label: 'Ladders' },

  { value: 'lighting', label: 'Lighting' },
  { value: 'books', label: 'Books' },
  { value: 'shops', label: 'Shops' },
  { value: 'houses', label: 'Houses' },
  { value: 'mechanical-tools', label: 'Mechanical Tools' },
  { value: 'restaurants', label: 'Restaurants' },




  { value: 'boxing', label: 'Boxing' },

  { value: 'cameras', label: 'Cameras' },



  { value: 'tents', label: 'Tents' },
  { value: 'lands', label: 'Lands' },
  { value: 'audio', label: 'Audio' },
  { value: 'tablets', label: 'Tablets' },
  { value: 'laptops', label: 'Laptops' },
  { value: 'sound-systems', label: 'Sound Systems' },
  { value: 'routers', label: 'Routers' },
  { value: 'chargers', label: 'Chargers' },
  { value: 'gym', label: 'Gym' },
  { value: 'musical', label: 'Musical' },
  { value: 'photography', label: 'Photography' },
  { value: 'power-tools', label: 'Power Tools' },
  { value: 'pressure-washers', label: 'Pressure Washers' },
  { value: 'printers', label: 'Printers' },
  { value: 'hunting', label: 'Hunting' },
  { value: 'billiard', label: 'Billiard' }
];

const getCityLabel = (city) => {
  const cityObj = cities.find((c) => c.value === city);
  return cityObj ? cityObj.label : city;
};


const generateListItems = (categoriess, city) =>
  categoriess.map((categoryy, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `${categoryy.label} for rent`, // Adjust this text for each specific language script
    url: `https://rents.ma/ar/${city}/${categoryy.value}/${categoryy.value}-for-rent`, // Locale removed
}));



export async function generateMetadata({ params }) {
  const { city } = params;
  const cityLabel = getCityLabel(city);

  return {
    title: `استكشاف الإيجارات في ${cityLabel} - سيارات، معدات، وأكثر | RENTS.ma`,
    description: `اكتشف أفضل خيارات الإيجار في ${cityLabel} مع RENTS.ma. استأجر سيارات، أدوات، إلكترونيات، وأكثر من مزودين موثوقين.`,
    keywords: `الإيجارات في ${cityLabel}, تأجير السيارات في ${cityLabel}, تأجير المعدات في ${cityLabel}, أدوات للإيجار في ${cityLabel}, تأجير الإلكترونيات في ${cityLabel}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/${city}`,
      title: `استكشاف الإيجارات في ${cityLabel} - سيارات، معدات، وأكثر | RENTS.ma`,
      description: `اكتشف أفضل خيارات الإيجار في ${cityLabel} مع RENTS.ma. استأجر سيارات، أدوات، إلكترونيات، وأكثر من مزودين موثوقين.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالمدينة إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `استكشاف الإيجارات في ${cityLabel} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `استكشاف الإيجارات في ${cityLabel} - سيارات، معدات، وأكثر | RENTS.ma`,
      description: `اكتشف أفضل خيارات الإيجار في ${cityLabel} مع RENTS.ma. استأجر سيارات، أدوات، إلكترونيات، وأكثر من مزودين موثوقين.`,
      image: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالمدينة إذا كانت متوفرة
    },
    alternates: {
      canonical: `https://rents.ma/ar/${city}`,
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
  const cityLabel = getCityLabel(city);


  const seoTitle = `استكشف أفضل الإيجارات في ${cityLabel} - سيارات، أدوات، إلكترونيات والمزيد | RENTS.ma`;

  const seoDescription = `تبحث عن خيارات تأجير موثوقة في ${cityLabel}؟
  اكتشف مجموعة واسعة من خيارات التأجير المتميزة مثل السيارات، الأدوات، والإلكترونيات على RENTS.ma.
  قارن بين الإعلانات، تحقق من التوفر، وتواصل مع مزودي الخدمات الموثوقين في ${cityLabel} لتأجير قصير أو طويل الأجل.
  سواء كنت بحاجة إلى مركبات للسفر، معدات للفعاليات، أو أدوات مهنية، فإن RENTS.ma هو سوقك الأمثل للإيجارات
  الآمنة وعالية الجودة. احجز مباشرة أو اتصل بالمزودين عبر الهاتف أو من خلال الدردشة الآمنة لإتمام معاملتك بكل سهولة.`;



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
        "name": cityLabel,
        "item": `https://rents.ma/ar/${city}`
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





      return (
        <MainLayout headerOnDark headerColor="white">
          {/* بيانات منظمة خاصة بالمدينة */}
          <Script
            type="application/ld+json"
            id="city-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `الإيجارات في ${cityLabel} | RENTS.ma`,
                url: `https://rents.ma/ar/${city}`,
                description: `استئجار سيارات، أدوات، إلكترونيات، وأكثر في ${cityLabel}. موفرون موثوقون على RENTS.ma.`,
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



          {/* عرض المحتوى الخاص بالمدينة */}
          <HomeViewCity listingData={listingData} params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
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

