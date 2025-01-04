import MainLayout from 'src/layouts/main';


import RestaurantsView from 'src/sections/restaurants-list/restaurants-list-view';
import Script from 'next/script';

// ----------------------------------------------------------------------


const topCitiesInMorocco = [
  { name: 'Casablanca', url: 'casablanca' },
  { name: 'Rabat', url: 'rabat' },
  { name: 'Marrakech', url: 'marrakech' },
  { name: 'Tangier', url: 'tangier' },
  { name: 'Fes', url: 'fes' },
  { name: 'Agadir', url: 'agadir' },
  { name: 'Oujda', url: 'oujda' },
  { name: 'Meknes', url: 'meknes' },
  { name: 'Tetouan', url: 'tetouan' },
  { name: 'Kenitra', url: 'kenitra' },
];

const generateCityJobsListItems = (cities) =>
  cities.map((city, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `Services in ${city.name}`,
    url: `https://rents.ma/en/services/${city.url}`,
}));


export const metadata = {
  title: 'Services in Morocco - Trusted Providers on RENTS.ma',
  description:
    'Discover a wide range of professional services across Morocco on RENTS.ma. From home maintenance to personal care, connect with reliable providers to meet your needs nationwide.',
  keywords: 'Professional services in Morocco, Home maintenance services, Personal care services, Trusted service providers in Morocco, Services on RENTS.ma',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/en/services',
    title: 'Services in Morocco - Trusted Providers on RENTS.ma',
    description:
      'Explore reliable professional services in Morocco. Connect with trusted providers for home maintenance, personal care, and more.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png', // Replace with a services-specific or generic image
        width: 1200,
        height: 630,
        alt: 'Services in Morocco - Trusted Providers on RENTS.ma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Services in Morocco - Trusted Providers on RENTS.ma',
    description:
      'Discover professional services across Morocco. Connect with reliable providers for home maintenance, personal care, and more.',
    image: '/favicon/android-chrome-512x512.png', // Replace with a services-specific or generic image
  },
  alternates: {
    canonical: 'https://rents.ma/en/services',
    languages: {
      en: 'https://rents.ma/en/services',
      ar: 'https://rents.ma/ar/services',
      fr: 'https://rents.ma/fr/services',
    },
  },
};


export default function RestaurantsPage() {


  return (
    <MainLayout>
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="services-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: 'Services in Morocco | RENTS.ma',
            url: 'https://rents.ma/en/services',
            description:
              'Explore trusted professional services in Morocco. Connect with providers for home maintenance, personal care, and more.',
            mainEntity: {
              "@type": "ItemList",
              itemListElement: generateCityJobsListItems(topCitiesInMorocco),

            },
          }),
        }}
      />
      {/* Render Services Content */}
      <RestaurantsView />
    </MainLayout>
  );


}
