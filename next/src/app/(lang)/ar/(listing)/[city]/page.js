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
  { value: 'morocco', label: 'جميع أنحاء المغرب' },
];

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


const getCityLabel = (city) => {
  const cityObj = cities.find((c) => c.value === city);
  return cityObj ? cityObj.label : city;
};


const generateListItems = (categoriess, city) =>
  categoriess.map((categoryy, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `${categoryy.label} rentals in ${city}`, // Adjust this text for each specific language script
    url: `https://rents.ma/ar/${city}/${categoryy.value}-rentals`, // Locale removed
}));



export async function generateMetadata({ params }) {
  const { city } = params;
  const cityLabel = getCityLabel(city);

  return {
    title: `استكشاف الإيجارات في ${cityLabel} - سيارات، معدات، وأكثر | Rents.ma`,
    description: `اكتشف أفضل خيارات الإيجار في ${cityLabel} مع Rents.ma. استأجر سيارات، أدوات، إلكترونيات، وأكثر من مزودين موثوقين.`,
    keywords: `الإيجارات في ${cityLabel}, تأجير السيارات في ${cityLabel}, تأجير المعدات في ${cityLabel}, أدوات للإيجار في ${cityLabel}, تأجير الإلكترونيات في ${cityLabel}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/${city}`,
      title: `استكشاف الإيجارات في ${cityLabel} - سيارات، معدات، وأكثر | Rents.ma`,
      description: `اكتشف أفضل خيارات الإيجار في ${cityLabel} مع Rents.ma. استأجر سيارات، أدوات، إلكترونيات، وأكثر من مزودين موثوقين.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالمدينة إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `استكشاف الإيجارات في ${cityLabel} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `استكشاف الإيجارات في ${cityLabel} - سيارات، معدات، وأكثر | Rents.ma`,
      description: `اكتشف أفضل خيارات الإيجار في ${cityLabel} مع Rents.ma. استأجر سيارات، أدوات، إلكترونيات، وأكثر من مزودين موثوقين.`,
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




  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "home",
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



    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: `كم تكلفة الإيجارات في ${cityLabel}؟`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `تتراوح أسعار الإيجار في ${cityLabel} حسب الفئة: سيارات تبدأ من 200 درهم/يوم، شقق من 300 درهم/ليلة، أدوات من 50 درهم/يوم.`,
          },
        },
        {
          "@type": "Question",
          name: `ما الوثائق المطلوبة للإيجار في ${cityLabel}؟`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `هوية سارية أو جواز سفر ورخصة قيادة للمركبات، وهوية ووديعة ضمان للشقق، وقد يُطلب وديعة للأدوات.`,
          },
        },
        {
          "@type": "Question",
          name: `أين يمكنني استلام الإيجار في ${cityLabel}؟`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `أماكن الاستلام تختلف حسب المزود: مكاتب في وسط المدينة، مراكز بالمطار، أو توصيل إلى مكان إقامتك.`,
          },
        },
      ],
    };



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
                name: `الإيجارات في ${cityLabel} | Rents.ma`,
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







              {/* FAQ */}
              <Script
                type="application/ld+json"
                id="faq-structured-data"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
              />

              {/* Hidden SEO & A11y */}
              <h1 style={visuallyHidden}>
                الإيجارات في {cityLabel} | سيارات، شقق، أدوات والمزيد
              </h1>
              <h2 style={visuallyHidden}>
                اكتشف أفضل خدمات الإيجار في {cityLabel}
              </h2>
              <h3 style={visuallyHidden}>
                إيجار سيارات · إيجار شقق · إيجار دراجات · إيجار معدات · وأكثر
              </h3>
              <h4 style={visuallyHidden}>
                نخدم {cityLabel} وضواحيها — المدينة القديمة، الأحياء الحديثة، والمطار
              </h4>

              {/* Hidden 1000-word city description */}
              <p style={visuallyHidden}>{`
                ${cityLabel} هو واحد من أكثر المدن حيوية في المغرب، ويقدم مجموعة شاملة من خيارات الإيجار عبر فئات متعددة. على Rents.ma، ستجد إيجار الشقق في ${cityLabel} بدءاً من الاستوديوهات التقليدية في المدينة القديمة إلى الشقق العصرية في الأحياء الجديدة، كلها مجهزة بخدمات مثل الواي فاي وتكييف الهواء والمطبخ الكامل.

                توفر خدمة إيجار السيارات في ${cityLabel} سيارات صغيرة واقتصادية مناسبة للطرق الحضرية، وسيارات عائلية مريحة، وسيارات دفع رباعي للاستكشاف خارج المدينة، بالإضافة إلى سيارات فاخرة للمناسبات الخاصة. أسعار الإيجار تبدأ من 200 درهم يومياً مع خيارات إيجار بالساعة واليوم والأسبوع.

                لركوب الدراجات، تشمل الخيارات تأجير الدراجات الهوائية والدراجات الكهربائية لاستكشاف الشوارع الخلابة والمسارات المخصصة. كما يمكنك استئجار سكوتر أو دراجة نارية لتجربة التنقل الحر عبر ممرات ${cityLabel}.

                تتوفر أيضاً خدمات إيجار أدوات وُجهّز العمل مثل المعدات الكهربائية والميكانيكية، والرافعات، والغسالات عالية الضغط، والمولدات، وجميعها مقدمة من مزودين معتمدين مع ضمان الصيانة والتوصيل إلى موقعك.

                إذا كنت تبحث عن أماكن إقامة فاخرة، يشمل Rents.ma إيجار الفيلات والرياضات المزودة بحمامات سباحة خاصة وخدمات ضيافة، مثالية للمجموعات والعائلات. يمكن أيضاً استئجار القوارب والرياضات المائية بالقرب من السواحل القريبة، بما في ذلك ألواح ركوب الأمواج والكاياك.

                بالنسبة للفعاليات، يستعرض القسم الخاص بالإيجارات تنظيم الحفلات والمؤتمرات مع خيام، وكراسي، وطاولات، وأنظمة صوت وإضاءة، مع خدمات التركيب والفك محترفة.

                توفر منصة Rents.ma خيارات دفع آمنة، ودعم متعدد اللغات (العربية، الفرنسية، الإنجليزية)، وتقويمات حية لمنع الحجز المزدوج، وسياسة إلغاء مرنة. يمكنك مقارنة الأسعار وقراءة التقييمات الحقيقية وحجز خدمتك خلال دقائق.

                اعتمد على Rents.ma لكل احتياجاتك في ${cityLabel} — الحل الأمثل، الأسهل، والأكثر موثوقية للإيجار في المغرب.
                      `}

              </p>




          {/* عرض المحتوى الخاص بالمدينة */}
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

