import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';

import HomeViewCategory from 'src/sections/home/home-view-category';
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
  { value: 'all-morocco', label: 'جميع أنحاء المغرب' },
];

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
          "url": `https://rents.ma/ar/${city}/${category}/${url}`
        },
        "url": `https://rents.ma/ar/${city}/${category}/${url}`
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
  const cityLabel = getCityLabel(city);

  return {
    title: `استئجار ${translatedCategory} في ${cityLabel} - Rents.ma`,
    description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${cityLabel} على Rents.ma. من قوائم الجودة إلى المزودين الموثوقين، استأجر الآن بسهولة في ${cityLabel}.`,
    keywords: `تأجير ${translatedCategory} في ${cityLabel}, ${translatedCategory} للإيجار في ${cityLabel}, أفضل تأجير ${translatedCategory} في ${cityLabel}, تأجير ${translatedCategory} من مزودين موثوقين في ${cityLabel}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/${city}/${category}-for-rent`,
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
      canonical: `https://rents.ma/ar/${city}/${category}-for-rent`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}-for-rent`,
        ar: `https://rents.ma/ar/${city}/${category}-for-rent`,
        fr: `https://rents.ma/fr/${city}/${category}-for-rent`,
      },
    },
  };
}

export default async function HomeCategoryPage ({ params })  {
  const { city } = params;
  const raw = params.category;
  const category = normalizeCategory(raw);

  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation
  const cityLabel = getCityLabel(city);

  const seoTitle = `اعثر على ${translatedCategory} للإيجار في ${cityLabel} - اكتشف مجموعة واسعة من خيارات الإيجار المتميزة على Rents.ma`;

  const seoDescription = `هل تبحث عن أفضل ${translatedCategory} للإيجار في ${cityLabel}؟
  اكتشف مجموعة واسعة من خيارات تأجير ${translatedCategory} على Rents.ma، المنصة الرائدة للإيجارات في المغرب.
  سواء كنت بحاجة إلى إيجار قصير الأجل أو طويل الأجل، يربطك Rents.ma بمقدمي خدمات موثوقين يقدمون عروضًا مميزة
  في ${cityLabel}. قارن الأسعار، تحقق من التوافر، واستفد من العروض الحصرية من الملاك والوكالات المعتمدة.
  تواصل مع مقدمي الخدمات مباشرة عبر الهاتف أو استخدم ميزة الدردشة الآمنة لحجز الإيجار بثقة.`;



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
          {/* بيانات منظمة خاصة بالفئة */}
          <Script
            type="application/ld+json"
            id="category-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `تأجير ${translatedCategory} في ${cityLabel} | Rents.ma`,
                url: `https://rents.ma/ar/${city}/${category}-for-rent`,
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

          {/* عرض محتوى خاص بالفئة */}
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

