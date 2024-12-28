import MainLayout from 'src/layouts/main';


import HomeViewCity from 'src/sections/home/home-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';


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
  { value: 'mobilier', label: 'Mobilier' },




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


const generateListItems = (categoriess, city) =>
  categoriess.map((categoryy, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `${categoryy.label} for rent`, // Adjust this text for each specific language script
    url: `https://rents.ma/ar/${city}/${categoryy.value}/${categoryy.value}-for-rent`, // Locale removed
}));
export async function generateMetadata({ params }) {
  const { city } = params;

  return {
    title: `استكشاف الإيجارات في ${city} - سيارات، معدات، وأكثر | RENTS.ma`,
    description: `اكتشف أفضل خيارات الإيجار في ${city} مع RENTS.ma. استأجر سيارات، أدوات، إلكترونيات، وأكثر من مزودين موثوقين.`,
    keywords: `الإيجارات في ${city}, تأجير السيارات في ${city}, تأجير المعدات في ${city}, أدوات للإيجار في ${city}, تأجير الإلكترونيات في ${city}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/${city}`,
      title: `استكشاف الإيجارات في ${city} - سيارات، معدات، وأكثر | RENTS.ma`,
      description: `اكتشف أفضل خيارات الإيجار في ${city} مع RENTS.ma. استأجر سيارات، أدوات، إلكترونيات، وأكثر من مزودين موثوقين.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالمدينة إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `استكشاف الإيجارات في ${city} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `استكشاف الإيجارات في ${city} - سيارات، معدات، وأكثر | RENTS.ma`,
      description: `اكتشف أفضل خيارات الإيجار في ${city} مع RENTS.ma. استأجر سيارات، أدوات، إلكترونيات، وأكثر من مزودين موثوقين.`,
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

const HomeCityPage = ({ params }) => {
  const { city } = params;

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
            name: `الإيجارات في ${city} | RENTS.ma`,
            url: `https://rents.ma/ar/${city}`,
            description: `استئجار سيارات، أدوات، إلكترونيات، وأكثر في ${city}. موفرون موثوقون على RENTS.ma.`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: generateListItems(categories, city),

            },
          }),
        }}
      />
      {/* عرض المحتوى الخاص بالمدينة */}
      <HomeViewCity params={params} />
    </MainLayout>
  );
};

HomeCityPage.propTypes = {
  params: PropTypes.shape({

    city: PropTypes.string.isRequired,


  }).isRequired,
};

export default HomeCityPage;
