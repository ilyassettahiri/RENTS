import MainLayout from 'src/layouts/main';



import BusinessListView from 'src/sections/business-list/business-list-view';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata() {

  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoryiconcover/shops.svg`;

  return {
    title: 'Stores - Rents.ma | Discover Trusted Businesses in Morocco',
    description: 'Explore the top stores and businesses on Rents.ma. Find trusted providers offering cars, properties, equipment, and more for rent in Morocco.',
    keywords: 'Stores in Morocco, Rents.ma stores, Rental businesses, Trusted providers, Rental services in Morocco',
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: 'https://rents.ma/en/stores',
      title: 'Stores - Rents.ma | Discover Trusted Businesses in Morocco',
      description: 'Discover trusted businesses on Rents.ma. Explore stores offering rentals for cars, properties, equipment, and more.',
      images: [
        {
          url: categoryImage, // Replace with a store-specific or generic image
          width: 1200,
          height: 630,
          alt: 'Stores - Rents.ma | Discover Trusted Businesses in Morocco',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Stores - Rents.ma | Discover Trusted Businesses in Morocco',
      description: 'Explore the top stores and businesses on Rents.ma. Find trusted providers offering cars, properties, equipment, and more for rent in Morocco.',
      image: categoryImage, // Replace with a store-specific or generic image
    },
    alternates: {
      canonical: 'https://rents.ma/en/stores',
      languages: {
        en: 'https://rents.ma/en/stores',
        ar: 'https://rents.ma/ar/stores',
        fr: 'https://rents.ma/fr/stores',
      },
    },
  };
}

export default function BusinessListPage() {


  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="stores-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: 'Stores - Rents.ma',
            url: 'https://rents.ma/en/stores',
            description: 'Explore trusted businesses offering rental services on Rents.ma. Discover cars, properties, equipment, and more.',
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: 'Car Rentals Store',
                  url: 'https://rents.ma/en/stores/cars',
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: 'Property Rentals Store',
                  url: 'https://rents.ma/en/stores/properties',
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: 'Equipment Rentals Store',
                  url: 'https://rents.ma/en/stores/equipment',
                },
              ],
            },
          }),
        }}
      />
      {/* Render Stores Content */}
      <BusinessListView />
    </MainLayout>
  );


}
