import MainLayout from 'src/layouts/main';


import RestaurantsListViewType from 'src/sections/restaurants-list/restaurants-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'all-cities' ? 'All Morocco' : city;


  return {
    title: `Hire Professional ${type} in ${displayCity} - Trusted Services on RENTS.ma`,
    description: `Need reliable ${type} services in ${displayCity}? RENTS.ma connects you with trusted professionals ready to meet your needs.`,
    keywords: `Professional ${type} in ${displayCity}, ${type} services ${displayCity}, Reliable ${type} providers ${displayCity}, Hire ${type} in ${displayCity}, ${type} on RENTS.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/services/${city}/${type}`,
      title: `Hire Professional ${type} in ${displayCity} - Trusted Services on RENTS.ma`,
      description: `Find reliable ${type} services in ${displayCity} on RENTS.ma. Connect with skilled professionals to meet your needs.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a type-specific or generic image
          width: 1200,
          height: 630,
          alt: `Hire Professional ${type} in ${displayCity} - Trusted Services on RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Hire Professional ${type} in ${displayCity} - Trusted Services on RENTS.ma`,
      description: `Find reliable ${type} services in ${displayCity} on RENTS.ma. Connect with skilled professionals to meet your needs.`,
      image: '/favicon/android-chrome-512x512.png', // Replace with a type-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/services/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/services/${city}/${type}`,
        ar: `https://rents.ma/ar/services/${city}/${type}`,
        fr: `https://rents.ma/fr/services/${city}/${type}`,
      },
    },
  };
}


const RestaurantsPageType = ({ params }) => {
  const { city, type } = params;
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;


  const seoTitle = `Hire Professional ${type} Services in ${displayCity} - Trusted Experts on RENTS.ma`;

  const seoDescription = `Looking for reliable ${type} services in ${displayCity}?
  RENTS.ma connects you with trusted professionals specializing in ${type} to meet your needs.
  Whether you require home maintenance, event planning, technical support, or specialized professional services,
  you can find top-rated providers in ${displayCity}. Explore verified experts, compare services, and book easily through RENTS.ma.
  Contact providers directly via phone or use the secure chat feature for a smooth booking experience.`;


  return (
    <MainLayout>
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="services-type-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `Professional ${type} in ${displayCity} | RENTS.ma`,
            url: `https://rents.ma/en/services/${city}/${type}`,
            description: `Find reliable ${type} services in ${displayCity} on RENTS.ma. Connect with skilled professionals to meet your needs.`,

          }),
        }}
      />
      {/* Render Type-Specific Content */}
      <RestaurantsListViewType params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
    </MainLayout>
  );
};

RestaurantsPageType.propTypes = {
  params: PropTypes.shape({
    // Add the necessary params validation
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

export default RestaurantsPageType;
