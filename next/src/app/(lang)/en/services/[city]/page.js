import MainLayout from 'src/layouts/main';


import ServicesListViewCity from 'src/sections/services-list/services-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;



  return {
    title: `Hire Professional Services in ${displayCity} - Trusted Providers on RENTS.ma`,
    description: `Find skilled professionals for hire in ${displayCity} on RENTS.ma. Connect with trustworthy providers offering a wide range of services to meet your needs. Explore the best options in ${displayCity} today!`,
    keywords: `Professional services in ${displayCity}, Hire skilled professionals in ${displayCity}, ${displayCity} service providers, Reliable services in ${displayCity}, Services in ${displayCity} on RENTS.ma`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/services/${city}`,
      title: `Hire Professional Services in ${displayCity} - Trusted Providers on RENTS.ma`,
      description: `Find reliable and skilled professionals offering services in ${displayCity}. Discover the best service providers on RENTS.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
          width: 1200,
          height: 630,
          alt: `Hire Professional Services in ${displayCity} - Trusted Providers on RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Hire Professional Services in ${displayCity} - Trusted Providers on RENTS.ma`,
      description: `Find reliable and skilled professionals offering services in ${displayCity}. Discover the best service providers on RENTS.ma.`,
      image: '/favicon/android-chrome-512x512.png', // Replace with a city-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/services/${city}`,
      languages: {
        en: `https://rents.ma/en/services/${city}`,
        ar: `https://rents.ma/ar/services/${city}`,
        fr: `https://rents.ma/fr/services/${city}`,
      },
    },
  };
}



const ServicesPageCity = ({ params }) => {
  const { city } = params;
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;

  const seoTitle = `Hire Professional Services in ${displayCity} - Trusted Providers on RENTS.ma`;

  const seoDescription = `Looking for reliable professional services in ${displayCity}?
  Explore a wide range of skilled service providers on RENTS.ma, Morocco's leading platform for trusted service rentals.
  Whether you need home maintenance, car repairs, catering, or specialized professional services, RENTS.ma connects you
  with the best providers in ${displayCity}. Discover verified experts, compare options, and contact service providers directly
  via phone or secure chat for a hassle-free booking experience.`;



  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://rents.ma/en"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "services",
        "item": `https://rents.ma/en/services`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/en/services/${city}`
      },

    ]
  };



  return (
    <MainLayout>
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="services-city-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `Professional Services in ${displayCity} | RENTS.ma`,
            url: `https://rents.ma/en/services/${city}`,
            description: `Explore trusted professional services in ${displayCity}. Connect with skilled providers for your needs.`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: 'Home Maintenance Services',
                  url: `https://rents.ma/en/services/${city}/nettoyage`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: 'Car Repair Services',
                  url: `https://rents.ma/en/services/${city}/car-repair`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: 'Traiteur Services',
                  url: `https://rents.ma/en/services/${city}/traiteur`,
                },
              ],
            },
          }),
        }}
      />



        <Script
          type="application/ld+json"
          id="breadcrumb-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbSchema),
          }}
        />




      {/* Render Services-Specific Content */}
      <ServicesListViewCity params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
    </MainLayout>
  );
};


ServicesPageCity.propTypes = {
  params: PropTypes.shape({

    city: PropTypes.string.isRequired,

  }).isRequired,
};

export default ServicesPageCity;
