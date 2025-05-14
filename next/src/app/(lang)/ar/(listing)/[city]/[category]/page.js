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
          "url": `https://rents.ma/ar/${city}/${category}/${category}-for-rent/${url}`
        },
        "url": `https://rents.ma/ar/${city}/${category}/${category}-for-rent/${url}`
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
  const cityLabel = getCityLabel(city);

  return {
    title: `استئجار ${translatedCategory} في ${cityLabel} - Rents.ma`,
    description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${cityLabel} على Rents.ma. من قوائم الجودة إلى المزودين الموثوقين، استأجر الآن بسهولة في ${cityLabel}.`,
    keywords: `تأجير ${translatedCategory} في ${cityLabel}, ${translatedCategory} للإيجار في ${cityLabel}, أفضل تأجير ${translatedCategory} في ${cityLabel}, تأجير ${translatedCategory} من مزودين موثوقين في ${cityLabel}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/${city}/${singular}-rentals`,
      title: `استئجار ${translatedCategory} في ${cityLabel} - Rents.ma`,
      description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${cityLabel} على Rents.ma. من قوائم الجودة إلى المزودين الموثوقين.`,
      images: [
        {
          url: categoryImage, // استبدل بصورة خاصة بالفئة إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `استئجار ${translatedCategory} في ${cityLabel} - Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `استئجار ${translatedCategory} في ${cityLabel} - Rents.ma`,
      description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${cityLabel} على Rents.ma. من قوائم الجودة إلى المزودين الموثوقين، استأجر الآن بسهولة.`,
      image: categoryImage, // استبدل بصورة خاصة بالفئة إذا كانت متوفرة
    },
    alternates: {
      canonical: `https://rents.ma/ar/${city}/${singular}-rentals`,
      languages: {
        en: `https://rents.ma/en/${city}/${singular}-rentals`,
        ar: `https://rents.ma/ar/${city}/${singular}-rentals`,
        fr: `https://rents.ma/fr/${city}/${singular}-rentals`,
      },
    },
  };
}

export default async function HomeCategoryPage ({ params })  {
  const { city } = params;
  const raw = params.category;
  const singular = raw.replace(/-rentals$/, '');


  const category = pluralCategoryMap[singular];


  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const cityLabel = getCityLabel(city);

  const seoTitle = `اعثر على ${translatedCategory} للإيجار في ${cityLabel} - اكتشف مجموعة واسعة من خيارات الإيجار المتميزة على Rents.ma`;


  const seoDescription = `اكتشف أفضل عروض تأجير ${translatedCategory} في ${cityLabel} على Rents.ma. من الإعلانات عالية الجودة إلى مقدمي الخدمات الموثوقين، اعثر على أفضل خيارات تأجير ${translatedCategory} المتاحة.`;


  const seoH3 = `عروض إيجار ${translatedCategory} ميسورة التكلفة بالقرب منك في ${cityLabel}`;








  const seoPagedetail = `
    هل تبحث عن أفضل خيارات تأجير ${translatedCategory} في ${cityLabel}؟
    على Rents.ma، نقدم لك منصة متكاملة وسهلة الاستخدام لعرض مئات الإعلانات من مزودين موثوقين في جميع أنحاء ${cityLabel}.
    ابدأ بكتابة اسم المدينة في شريط البحث، واختر فئة «${translatedCategory}» لتصفية النتائج فورياً.
    يمكنك ضبط عوامل التصفية بحسب ميزانيتك—من الأسعار اليومية إلى الأسبوعية—وتحديد مواعيد الاستلام والإرجاع المناسبة لك.
    يعرض كل إعلان صوراً عالية الجودة ووصفاً تفصيلياً لمواصفات ${translatedCategory}: السعة، الحالة، الخدمات المضافة، وسياسة التأمين.
    عند العثور على الإعلان المثالي، انتقل إلى صفحة التفاصيل للاطلاع على جدول التوفر اللحظي والتكاليف الإضافية إن وجدت.
    يتميز نظام الحجز الآمن بخطوات بسيطة: اختر المدة، أضف الاختيارات الإضافية (تأمين شامل، نظام ملاحة GPS، مقعد أطفال، خدمات تنظيف)، ثم أكّد الحجز باستخدام هويتك أو رخصة قيادتك.
    دعم الدفع متعدد الخيارات يتيح لك الدفع عبر البطاقات المصرفية، التحويل البنكي، المحافظ الإلكترونية، أو الدفع نقداً عند التسليم في بعض المناطق.
    فور إتمام الدفع، يصلك تأكيد عبر البريد الإلكتروني والرسائل النصية يحتوي على رقم الحجز والتعليمات التفصيلية لاستلام ${translatedCategory}.
    في يوم الاستلام، قم بإبراز التأكيد والوثائق المطلوبة لمقدم الخدمة أو استلم ${translatedCategory} في موقع التسليم المحدد.
    لا تنسَ إجراء جولة تفقدية مع المزود وتدوين أي ملاحظات على حالة ${translatedCategory} قبل المغادرة لتجنب أي خلافات لاحقة.
    استمتع بخدمات دعم الطوارئ على مدار الساعة، سواء لطلب مساعدة على الطريق أو استبدال عاجل للمركبة أو المعدّة.
    عند انتهاء الفترة، استخدم نظام المراسلة الداخلي لتنسيق عملية الإرجاع: إما في نقطة الاستلام الأصلية أو في موقع آخر حسب الاتفاق.
    بعد فحص الحالة، يفرج المزود عن وديعة التأمين خلال 48 ساعة عمل، شريطة إرجاع ${translatedCategory} في نفس حالة الاستلام.
    إذا كنت بحاجة إلى تمديد فترة الإيجار، سجّل دخولك إلى حسابك على Rents.ma وقدم طلب تمديد؛ يرد معظم المزودين خلال ساعات وتتم العملية آلياً.
    بعد كل تجربة، شارك تقييمك وانطباعاتك لتحسين جودة الخدمة وضمان شفافية أكبر للمستخدمين المقبلين.
    للمؤسسات والعقود طويلة الأمد، نوفر عروضاً مخصصة تشمل أسعاراً تنافسية، شروطاً مرنة، وإدارة حساب مخصصة مع باقات شاملة للتأمين والصيانة.
    استكشف أيضاً عروضنا الصديقة للبيئة من ${translatedCategory} الكهربائية والهجينة، وتمتّع بخصومات موسمية وبرنامج ولاء يكافئ كل عملية حجز.
    في Rents.ma، نجمع بين الثقة والسهولة والسرعة في حجز ${translatedCategory} في ${cityLabel}، لتعيش تجربة تأجير لا تضاهى.
  `;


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
      {
        "@type": "ListItem",
        "position": 3,
        "name": translatedCategory,
        "item": `https://rents.ma/ar/${city}/${singular}-rentals`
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
          "name": `كيف أحجز تأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `ابحث عن ${translatedCategory} المتوفرة في ${cityLabel}، اختر التواريخ، حدّد الخيارات الإضافية (تأمين، GPS، إلخ)، ثم أكمل الدفع. ستتلقى تأكيداً فورياً عبر البريد الإلكتروني والرسائل النصية.`
          }
        },
        {
          "@type": "Question",
          "name": `ما الوثائق المطلوبة لاستئجار ${translatedCategory}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `تحتاج إلى رخصة قيادة سارية (للمركبات) أو بطاقة هوية حكومية، بالإضافة إلى بطاقة ائتمان/خصم كضمان. قد يطلب بعض المزودين إثبات عنوان أو وثيقة إضافية.`
          }
        },
        {
          "@type": "Question",
          "name": `هل يمكنني تمديد مدة استئجار ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `نعم—سجّل الدخول إلى حسابك في Rents.ma، انتقل إلى "حجوزاتي النشطة" وقدم طلب تمديد. يرد معظم المزودين خلال ساعات ويعدّلون حجزك تلقائياً.`
          }
        },
        {
          "@type": "Question",
          "name": `كم مسبقاً يمكنني حجز تأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `يمكنك الحجز قبل 12 شهراً على Rents.ma. في موسم الذروة في ${cityLabel}، ننصح بالحجز قبل أسبوعين على الأقل للحصول على أفضل العروض.`
          }
        },
        {
          "@type": "Question",
          "name": `ما طرق الدفع المقبولة لتأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `نقبل بطاقات الائتمان/الخصم الرئيسية، التحويلات البنكية، المحافظ الرقمية (PayPal، Apple Pay)، وعند التوفر الدفع نقداً عند التسليم. تظهر كل الخيارات عند الدفع.`
          }
        },
        {
          "@type": "Question",
          "name": `هل مطلوب وديعة تأمين لتأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `نعم. تُحتجز وديعة قابلة للاسترداد على بطاقتك أو تجمع نقداً عند الاستلام. بعد إعادة ${translatedCategory} بحالة جيدة، تحرر الوديعة خلال 48 ساعة عمل.`
          }
        },
        {
          "@type": "Question",
          "name": `ما سياسة الإلغاء والاسترداد لتأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `الإلغاء مجاني حتى 48 ساعة قبل موعد الاستلام. بعد ذلك، تُطبق رسوم 20%. تُعالج الاستردادات على وسيلة الدفع الأصلية خلال 5–7 أيام عمل.`
          }
        },
        {
          "@type": "Question",
          "name": `هل يمكنني استلام وإعادة ${translatedCategory} في مواقع مختلفة في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `نعم، توفر الكثير من المزودين خدمة ذهاب فقط—اختر مدينة الإعادة في الفلاتر. قد تُطبق رسوم إضافية حسب المزود.`
          }
        },
        {
          "@type": "Question",
          "name": `ما الحد الأدنى للعمر لتأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `الحد الأدنى غالباً 21 عاماً للمركبات (25 عاماً لدى بعض المزودين). قد تختلف الشروط للمعدات—تحقق من متطلبات كل إعلان.`
          }
        },
        {
          "@type": "Question",
          "name": `هل التأمين مشمول مع تأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `تغطية التأمين الأساسية مشمولة. يمكنك اختيار باقة شاملة (تصادم، سرقة، مسؤولية) عند الدفع مقابل رسوم إضافية.`
          }
        },
        {
          "@type": "Question",
          "name": `هل يمكنني إضافة سائقين إضافيين لتأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `نعم. بعد الحجز، توجه إلى "حجوزاتي"، اختر الحجز ثم "إضافة سائق". يُطبق عادةً رسم يومي لكل سائق إضافي.`
          }
        },
        {
          "@type": "Question",
          "name": `ما سياسات الوقود والتنظيف لتأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `يجب إعادة المركبة بنفس مستوى الوقود عند الاستلام. قد تُفرض رسوم تنظيف إذا أُعيدت بحالة غير نظيفة. يجب إعادة المعدات في حالتها الأصلية لتجنب الرسوم.`
          }
        },
        {
          "@type": "Question",
          "name": `ماذا أفعل إذا تعطلت ${translatedCategory} أثناء فترة الإيجار في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `جميع المزودين يقدمون خدمة المساعدة على الطريق 24/7 أو استبدال فوري. استخدم رقم الطوارئ المرفق في رسالة التأكيد أو في حسابك.`
          }
        },
        {
          "@type": "Question",
          "name": `هل يقدم المزودون في ${cityLabel} خدمة التوصيل والاستلام لتأجير ${translatedCategory}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `نعم، كثيرٌ منهم يقدمون التوصيل إلى الفندق أو المنزل برسوم إضافية أو مجاناً. فعل فلتر "توصيل واستلام" في نتائج البحث للمقارنة.`
          }
        },
        {
          "@type": "Question",
          "name": `كيف أترك تقييماً بعد تأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `بعد انتهاء فترة الإيجار، ستصلك رسالة بريدية لدعوتك لترك تقييم. يمكنك أيضاً الذهاب إلى "حجوزاتي" ثم الضغط على "ترك تقييم".`
          }
        },
        {
          "@type": "Question",
          "name": `هل هناك باقات جماعية أو مؤسسية لتأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `نعم—قدّم استفساراً عبر صفحة "Business Rentals" للحصول على عرض مخصص، أسعار جماعية، ودعم خاص خلال 24 ساعة.`
          }
        },
        {
          "@type": "Question",
          "name": `هل يمكنني استخدام فلتر الإيجار الصديق للبيئة لتأجير ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `نعم: فَعّل فلتر "صديق للبيئة" لعرض الخيارات الكهربائية، الهجينة والمنخفضة الانبعاثات مع توفر الأسعار في الوقت الفعلي.`
          }
        },
        {
          "@type": "Question",
          "name": `كيف تعمل برامج الولاء والعروض الترويجية على Rents.ma؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `اكسب نقاطاً مع كل حجز واستبدلها بخصومات. اطلع على قسم "المكافآت" للعروض الموسمية، برامج الإحالة والمزايا الحصرية.`
          }
        },
        {
          "@type": "Question",
          "name": `ماذا أفعل إذا احتجت إلى تعديل أو إلغاء حجز ${translatedCategory} في ${cityLabel}؟`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `سجّل الدخول، انتقل إلى "حجوزاتي"، ثم اختر "تعديل" أو "إلغاء". سيعرض لك النظام أي رسوم محتملة والمبلغ المسترد قبل التأكيد.`
          }
        }
      ]
    };


      return (
        <MainLayout headerOnDark headerColor="white">
          {/* بيانات منظمة خاصة بالفئة */}
          <Script
            type="application/ld+json"
            id="category-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `تأجير ${translatedCategory} في ${cityLabel} | Rents.ma`,
                url: `https://rents.ma/ar/${city}/${singular}-rentals`,
                description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${cityLabel} على Rents.ma. من قوائم الجودة إلى المزودين الموثوقين.`,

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



          {/* عرض محتوى خاص بالفئة */}
          <HomeViewCategory listingData={listingData} params={params} category={category}/>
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

