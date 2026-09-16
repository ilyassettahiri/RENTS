import MainLayout from 'src/layouts/main';
import MaintenanceView from 'src/sections/status/maintenance-view';
import Script from 'next/script';

export async function generateMetadata() {
  return {
    title: 'Under Maintenance - Rents.ma | We’ll Be Back Soon',
    description: 'RENTS.ma is currently undergoing maintenance. We’ll be back shortly with improved features and services.',
    keywords: 'Maintenance, Rents.ma maintenance, Website under maintenance, Rental platform updates',
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: 'https://rents.ma/en/maintenance',
      title: 'Under Maintenance - Rents.ma | We’ll Be Back Soon',
      description: 'Our website is currently under maintenance. Please check back later for improved services and features.',
      images: [
        {
          url: '/android-chrome-512x512.png', // Replace with a maintenance-specific or generic image
          width: 1200,
          height: 630,
          alt: 'Under Maintenance - Rents.ma',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Under Maintenance - Rents.ma | We’ll Be Back Soon',
      description: 'We’re currently working on improvements. Please check back shortly!',
      image: '/android-chrome-512x512.png', // Replace with a maintenance-specific or generic image
    },

  };
}

export default function MaintenancePage() {
  return (
    <MainLayout>
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="maintenance-page-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: 'Under Maintenance - Rents.ma',
            url: 'https://rents.ma/maintenance',
            description: 'RENTS.ma is currently undergoing maintenance. We’ll be back shortly with improved features and services.',
          }),
        }}
      />
      {/* Render Maintenance Content */}
      <MaintenanceView />
    </MainLayout>
  );
}
