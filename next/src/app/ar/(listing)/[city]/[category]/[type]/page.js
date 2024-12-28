import MainLayout from 'src/layouts/main';


import HomeViewType from 'src/sections/home/home-view-city';
import Script from 'next/script';
import PropTypes from 'prop-types';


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
  const { city, category, type } = params;
  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation

  return {
    title: `استئجار ${translatedCategory} في ${city} - RENTS.ma`,
    description: `استكشف أفضل خيارات تأجير ${translatedCategory} في ${city} على RENTS.ma. اعثر على أفضل العروض من مزودين موثوقين لتلبية احتياجاتك في ${city}.`,
    keywords: `${translatedCategory} للإيجار في ${city}, ${city} ${translatedCategory} للإيجار, أفضل ${translatedCategory} للإيجار في ${city}, تأجير ${translatedCategory} موثوق في ${city}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/${city}/${category}/${type}`,
      title: `استئجار ${translatedCategory} في ${city} - RENTS.ma`,
      description: `استكشف عروض تأجير ${translatedCategory} موثوقة في ${city}. اعثر على أفضل العروض من مزودين موثوقين على RENTS.ma.`,
      images: [
        {
          url: categoryImage, // استبدل بصورة خاصة بالنوع إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `استئجار ${translatedCategory} في ${city} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `استئجار ${translatedCategory} في ${city} - RENTS.ma`,
      description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${city} على RENTS.ma. من قوائم الجودة إلى المزودين الموثوقين، اعثر على أفضل العروض المتاحة في ${city}.`,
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

const HomeTypePage = ({ params }) => {
  const { city, category, type } = params;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation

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
            name: `${translatedCategory} للإيجار في ${city} | RENTS.ma`,
            url: `https://rents.ma/ar/${city}/${category}/${type}`,
            description: `استكشف أفضل عروض تأجير ${translatedCategory} في ${city}. اكتشف قوائم موثوقة ومزودين على RENTS.ma.`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: `${translatedCategory} العرض 1`,
                  url: `https://rents.ma/ar/${city}/${category}/${type}/listing1`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: `${translatedCategory} العرض 2`,
                  url: `https://rents.ma/ar/${city}/${category}/${type}/listing2`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: `${translatedCategory} العرض 3`,
                  url: `https://rents.ma/ar/${city}/${category}/${type}/listing3`,
                },
              ],
            },
          }),
        }}
      />
      {/* عرض محتوى خاص بالنوع */}
      <HomeViewType params={params} />
    </MainLayout>
  );
};

HomeTypePage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

export default HomeTypePage;
