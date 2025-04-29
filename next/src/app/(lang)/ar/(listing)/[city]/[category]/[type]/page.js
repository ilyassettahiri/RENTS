import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';

import Typography from '@mui/material/Typography';


import HomeViewType from 'src/sections/home/home-view-city';
import Script from 'next/script';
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
  tours: 'جولات',
  'power-tools': 'أدوات كهربائية',
  'pressure-washers': 'غسالات الضغط',
  printers: 'طابعات',
  hunting: 'صيد',
  billiard: 'بلياردو',
};

const translateCategoryToAr = (category) => categoryTranslationsAr[category] || category;

const getCityLabel = (city) => {
  const cityObj = cities.find((c) => c.value === city);
  return cityObj ? cityObj.label : city;
};


export async function generateMetadata({ params }) {
  const { city, category, type } = params;

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const cityLabel = getCityLabel(city);

  return {
    title: `استئجار ${translatedCategory} في ${cityLabel} - Rents.ma`,
    description: `استكشف أفضل خيارات تأجير ${translatedCategory} في ${cityLabel} على Rents.ma. اعثر على أفضل العروض من مزودين موثوقين لتلبية احتياجاتك في ${cityLabel}.`,
    keywords: `${translatedCategory} للإيجار في ${cityLabel}, ${cityLabel} ${translatedCategory} للإيجار, أفضل ${translatedCategory} للإيجار في ${cityLabel}, تأجير ${translatedCategory} موثوق في ${cityLabel}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/${city}/${category}/${type}`,
      title: `استئجار ${translatedCategory} في ${cityLabel} - Rents.ma`,
      description: `استكشف عروض تأجير ${translatedCategory} موثوقة في ${cityLabel}. اعثر على أفضل العروض من مزودين موثوقين على Rents.ma.`,
      images: [
        {
          url: categoryImage, // استبدل بصورة خاصة بالنوع إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `استئجار ${translatedCategory} في ${cityLabel} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `استئجار ${translatedCategory} في ${cityLabel} - Rents.ma`,
      description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${cityLabel} على Rents.ma. من قوائم الجودة إلى المزودين الموثوقين، اعثر على أفضل العروض المتاحة في ${cityLabel}.`,
      image: categoryImage, // استبدل بصورة خاصة بالنوع إذا كانت متوفرة
    },
    alternates: {
      canonical: `https://rents.ma/ar/${city}/${category}/${type}`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}/${type}`,
        ar: `https://rents.ma/ar/${city}/${category}/${type}`,
        fr: `https://rents.ma/fr/${city}/${category}/${type}`,
      },
    },
  };
}

export default async function HomeTypePage  ({ params }) {
  const { city, category, type } = params;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const cityLabel = getCityLabel(city);

  const seoTitle = `اعثر على ${translatedCategory} للإيجار في ${cityLabel} - اكتشف مجموعة واسعة من خيارات الإيجار المتميزة على Rents.ma`;

  const seoDescription = `هل تبحث عن أفضل ${translatedCategory} للإيجار في ${cityLabel}؟
  اكتشف مجموعة واسعة من خيارات تأجير ${translatedCategory} على Rents.ma، المنصة الرائدة للإيجارات في المغرب.
  سواء كنت بحاجة إلى إيجار قصير الأجل أو طويل الأجل، يربطك Rents.ma بمقدمي خدمات موثوقين يقدمون عروضًا مميزة
  في ${cityLabel}. قارن الأسعار، تحقق من التوافر، واستفد من العروض الحصرية من الملاك والوكالات المعتمدة.
  تواصل مع مقدمي الخدمات مباشرة عبر الهاتف أو استخدم ميزة الدردشة الآمنة لحجز الإيجار بثقة.`;


  const seoH3 = `عروض إيجار ${translatedCategory} بأسعار معقولة في ${cityLabel}`;

  // 2) Detailed SEO paragraph (Arabic)
  const seoPagedetail = `
    اكتشف أفضل خيارات استئجار ${translatedCategory} في ${cityLabel} عبر Rents.ma.
    قم بتصفية النتائج حسب السعر والتوافر وتقييم المزود والمزيد لتجد الخيار الأمثل.
    يضمن نظام الحجز الآمن لدينا حجزاً سريعاً مع خيارات دفع متعددة (بطاقات بنكية، تحويل، محافظ إلكترونية).
    استمتع بدعم 24/7 وتقارير فورية عبر البريد الإلكتروني والرسائل النصية بعد كل عملية حجز.
    سواء كنت تبحث عن إيجار قصير الأجل أو طويل الأجل، يربطك Rents.ma بمزودين موثوقين يقدمون أسعاراً شفافة وجودة عالية.
  `;

  // 3) FAQ structured data (Arabic)
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": `كيف أحجز ${translatedCategory} في ${cityLabel}؟`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `ابحث عن ${translatedCategory} المتاحة في ${cityLabel}، اختر التواريخ، حدّد الخيارات الإضافية (التأمين، GPS، مقعد أطفال)، ثم أكمل الدفع. ستتلقى تأكيداً فورياً عبر البريد الإلكتروني والرسائل النصية.`
        }
      },
      {
        "@type": "Question",
        "name": `ما هي الوثائق المطلوبة لاستئجار ${translatedCategory}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `تحتاج إلى رخصة قيادة سارية أو بطاقة هوية حكومية سارية بالإضافة إلى بطاقة ائتمان/خصم كتأمين. قد يطلب بعض المزودين إثبات إقامة أو وثائق إضافية.`
        }
      },
      {
        "@type": "Question",
        "name": `هل يمكنني تمديد مدة استئجار ${translatedCategory} في ${cityLabel}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `نعم—سجّل دخولك إلى حسابك في Rents.ma، انتقل إلى الحجوزات النشطة وقدم طلب تمديد. يرد معظم المزودين خلال ساعات ويتم تعديل حجزك تلقائياً.`
        }
      }
    ]
  };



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
      {
        "@type": "ListItem",
        "position": 3,
        "name": translatedCategory,
        "item": `https://rents.ma/ar/${city}/${category}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/ar/${city}/${category}/${type}`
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





      return (
        <MainLayout headerOnDark headerColor="white">
          {/* بيانات منظمة خاصة بالنوع */}
          <Script
            type="application/ld+json"
            id="type-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `${translatedCategory} للإيجار في ${cityLabel} | Rents.ma`,
                url: `https://rents.ma/ar/${city}/${category}/${type}`,
                description: `استكشف أفضل عروض تأجير ${translatedCategory} في ${cityLabel}. اكتشف قوائم موثوقة ومزودين على Rents.ma.`,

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
              id="faq-fr-jsonld"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify(faqSchema)
              }}
            />




            <Typography component="h1" sx={visuallyHidden}> {seoTitle}</Typography>

            <Typography component="h2" sx={visuallyHidden}> {seoDescription}</Typography>

            <Typography component="h3" sx={visuallyHidden}> {seoH3}</Typography>


            <Typography component="p" sx={visuallyHidden}> {seoPagedetail}</Typography>




          {/* عرض محتوى خاص بالنوع */}
          <HomeViewType listingData={listingData} params={params} />
        </MainLayout>
      );


  } catch (error) {
    console.error('Error fetching Listing data:', error);


    return <HomeViewType params={params} listingData={null} />;
  }
};

HomeTypePage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

