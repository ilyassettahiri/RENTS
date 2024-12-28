import MainLayout from 'src/layouts/main';

import HomeViewType from 'src/sections/home/home-view-city';

import Script from 'next/script';

import PropTypes from 'prop-types';


export async function generateMetadata({ params }) {
  const { city, category, type } = params;

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;

  return {
    title: `Find ${category} for Rent in ${city} - RENTS.ma`,
    description: `Explore top listings for ${category} rentals in ${city} on RENTS.ma. Find quality options and trusted providers to meet your needs in ${city}.`,
    keywords: `${category} rentals in ${city}, ${city} ${category} for rent, Best ${category} rentals in ${city}, Trusted ${category} rentals ${city}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}/${category}/${type}`,
      title: `Find ${category} for Rent in ${city} - RENTS.ma`,
      description: `Explore trusted listings for ${category} rentals in ${city}. Find quality options from trusted providers on RENTS.ma.`,
      images: [
        {
          url: categoryImage, // Replace with a type-specific or generic image
          width: 1200,
          height: 630,
          alt: `Find ${category} for Rent in ${city} - RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Find ${category} for Rent in ${city} - RENTS.ma`,
      description: `Discover top ${category} rental options in ${city} on RENTS.ma. From quality listings to trusted providers, find the best rentals available in ${city}.`,
      image: categoryImage, // Replace with a type-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}/${category}/${type}`,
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
            name: `${category} Rentals in ${city} | RENTS.ma`,
            url: `https://rents.ma/en/${city}/${category}/${type}`,
            description: `Explore the best ${category} rentals in ${city}. Discover trusted listings and providers on RENTS.ma.`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: `${category} Listing 1`,
                  url: `https://rents.ma/en/${city}/${category}/${type}/listing1`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: `${category} Listing 2`,
                  url: `https://rents.ma/en/${city}/${category}/${type}/listing2`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: `${category} Listing 3`,
                  url: `https://rents.ma/en/${city}/${category}/${type}/listing3`,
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
