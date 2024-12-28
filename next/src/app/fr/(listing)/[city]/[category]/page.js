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
    title: `Trouvez ${translatedCategory} à louer à ${city} - RENTS.ma`,
    description: `Découvrez les meilleures options de location de ${translatedCategory} à ${city} sur RENTS.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent à ${city}.`,
    keywords: `Locations de ${translatedCategory} à ${city}, ${translatedCategory} à louer à ${city}, Meilleures locations de ${translatedCategory} à ${city}, Locations de confiance de ${translatedCategory} à ${city}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}/${category}`,
      title: `Trouvez ${translatedCategory} à louer à ${city} - RENTS.ma`,
      description: `Explorez les meilleures options de location de ${translatedCategory} à ${city} sur RENTS.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent.`,
      images: [
        {
          url: categoryImage, // Replace with a category-specific or generic image
          width: 1200,
          height: 630,
          alt: `Trouvez ${translatedCategory} à louer à ${city} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Trouvez ${translatedCategory} à louer à ${city} - RENTS.ma`,
      description: `Découvrez les meilleures options de location de ${translatedCategory} à ${city} sur RENTS.ma. Des annonces de qualité et des fournisseurs de confiance vous attendent.`,
      image: categoryImage, // Replace with a category-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/fr/${city}/${category}`,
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
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="category-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `Locations de ${translatedCategory} à ${city} | RENTS.ma`,
            url: `https://rents.ma/fr/${city}/${category}`,
            description: `Explorez les meilleures locations de ${translatedCategory} à ${city}. Découvrez des annonces fiables et des fournisseurs sur RENTS.ma.`,

          }),
        }}
      />
      {/* Render Category-Specific Content */}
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
