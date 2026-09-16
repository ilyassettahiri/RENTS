import MainLayout from 'src/layouts/main';

import ComingSoonView from 'src/sections/status/coming-soon-view';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata() {
  return {
    title: 'Coming Soon - Rents.ma | Exciting Updates Await',
    description: 'Stay tuned for exciting updates from Rents.ma. Our latest features and services are coming soon!',
    keywords: 'Coming soon, Rents.ma updates, New features Rents.ma, Rental services updates',
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: 'https://rents.ma/coming-soon',
      title: 'Coming Soon - Rents.ma | Exciting Updates Await',
      description: 'Discover the latest features and updates coming to Rents.ma. Stay tuned for more!',
      images: [
        {
          url: '/android-chrome-512x512.png', // Replace with a coming-soon-specific or generic image
          width: 1200,
          height: 630,
          alt: 'Coming Soon - Rents.ma',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Coming Soon - Rents.ma | Exciting Updates Await',
      description: 'Stay updated on what’s coming next at Rents.ma. New features and services are on the way!',
      image: '/android-chrome-512x512.png', // Replace with a coming-soon-specific or generic image
    },

  };
}

export default function ComingSoonPage() {



  return (
    <MainLayout>
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="coming-soon-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: 'Coming Soon - Rents.ma',
            url: 'https://rents.ma/coming-soon',
            description: 'Stay tuned for the latest updates and features coming to Rents.ma.',
            potentialAction: {
              "@type": "InformAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: 'https://rents.ma/coming-soon',
                actionPlatform: [
                  "http://schema.org/DesktopWebPlatform",
                  "http://schema.org/MobileWebPlatform",
                ],
              },
            },
          }),
        }}
      />
      {/* Render Coming Soon Content */}
      <ComingSoonView />
    </MainLayout>
  );



}
