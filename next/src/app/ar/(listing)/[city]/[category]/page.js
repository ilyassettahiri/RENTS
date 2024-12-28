import MainLayout from 'src/layouts/main';


import HomeViewCategory from 'src/sections/home/home-view-category';
import PropTypes from 'prop-types';
import Script from 'next/script';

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

const translateCategoryToAr = (category) => categoryTranslationsAr[category] || category;



export async function generateMetadata({ params }) {
  const { city, category } = params;
  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation

  return {
    title: `استئجار ${translatedCategory} في ${city} - RENTS.ma`,
    description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${city} على RENTS.ma. من قوائم الجودة إلى المزودين الموثوقين، استأجر الآن بسهولة في ${city}.`,
    keywords: `تأجير ${translatedCategory} في ${city}, ${translatedCategory} للإيجار في ${city}, أفضل تأجير ${translatedCategory} في ${city}, تأجير ${translatedCategory} من مزودين موثوقين في ${city}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/${city}/${category}`,
      title: `استئجار ${translatedCategory} في ${city} - RENTS.ma`,
      description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${city} على RENTS.ma. من قوائم الجودة إلى المزودين الموثوقين.`,
      images: [
        {
          url: categoryImage, // استبدل بصورة خاصة بالفئة إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `استئجار ${translatedCategory} في ${city} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `استئجار ${translatedCategory} في ${city} - RENTS.ma`,
      description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${city} على RENTS.ma. من قوائم الجودة إلى المزودين الموثوقين، استأجر الآن بسهولة.`,
      image: categoryImage, // استبدل بصورة خاصة بالفئة إذا كانت متوفرة
    },
    alternates: {
      canonical: `https://rents.ma/ar/${city}/${category}`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}`,
        ar: `https://rents.ma/ar/${city}/${category}`,
        fr: `https://rents.ma/fr/${city}/${category}`,
      },
    },
  };
}

const HomeCategoryPage = ({ params }) => {
  const { city, category } = params;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation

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
            name: `تأجير ${translatedCategory} في ${city} | RENTS.ma`,
            url: `https://rents.ma/ar/${city}/${category}`,
            description: `اكتشف أفضل خيارات تأجير ${translatedCategory} في ${city} على RENTS.ma. من قوائم الجودة إلى المزودين الموثوقين.`,

          }),
        }}
      />
      {/* عرض محتوى خاص بالفئة */}
      <HomeViewCategory params={params} />
    </MainLayout>
  );
};

HomeCategoryPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};

export default HomeCategoryPage;
