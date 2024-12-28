import MainLayout from 'src/layouts/main';


import HomeViewType from 'src/sections/home/home-view-city';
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

const translateCategoryToAr = (category) => {
  return categoryTranslationsAr[category] || category; // Return translation or the original value if not found
};


export async function generateMetadata({ params }) {
  const { city, category, type } = params;
  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation

  return {
    title: `Louez ${translatedCategory} à ${city} - RENTS.ma`,
    description: `Explorez les meilleures annonces de location de ${translatedCategory} à ${city} sur RENTS.ma. Trouvez des options de qualité et des fournisseurs de confiance pour répondre à vos besoins à ${city}.`,
    keywords: `Locations de ${translatedCategory} à ${city}, ${city} ${translatedCategory} à louer, Meilleures locations de ${translatedCategory} à ${city}, Locations de ${translatedCategory} fiables à ${city}`,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/${city}/${category}/${type}`,
      title: `Louez ${translatedCategory} à ${city} - RENTS.ma`,
      description: `Explorez des annonces fiables pour la location de ${translatedCategory} à ${city}. Trouvez des options de qualité auprès de fournisseurs de confiance sur RENTS.ma.`,
      images: [
        {
          url: categoryImage, // Replace with a type-specific or generic image
          width: 1200,
          height: 630,
          alt: `Louez ${translatedCategory} à ${city} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Louez ${translatedCategory} à ${city} - RENTS.ma`,
      description: `Découvrez les meilleures options de location de ${translatedCategory} à ${city} sur RENTS.ma. Trouvez des annonces de qualité et des fournisseurs fiables à ${city}.`,
      image: categoryImage, // Replace with a type-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/fr/${city}/${category}/${type}`,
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
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="type-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `${translatedCategory} à louer à ${city} | RENTS.ma`,
            url: `https://rents.ma/fr/${city}/${category}/${type}`,
            description: `Explorez les meilleures locations de ${translatedCategory} à ${city}. Découvrez des annonces fiables et des fournisseurs sur RENTS.ma.`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: `${translatedCategory} Annonce 1`,
                  url: `https://rents.ma/fr/${city}/${category}/${type}/annonce1`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: `${translatedCategory} Annonce 2`,
                  url: `https://rents.ma/fr/${city}/${category}/${type}/annonce2`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: `${translatedCategory} Annonce 3`,
                  url: `https://rents.ma/fr/${city}/${category}/${type}/annonce3`,
                },
              ],
            },
          }),
        }}
      />
      {/* Render Type-Specific Content */}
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
