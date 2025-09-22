
import PropTypes from 'prop-types';

import Script from 'next/script';
import { cookies } from 'next/headers';

import ClientAnalytics from 'src/app/client-analytics';

import ClientLayout from 'src/app/client-layout';


export const metadata = {

  metadataBase: new URL('https://rents.ma'),
  title: 'RENTS.ma – Rent Anything in Morocco: Cars, Bikes & More',
  description: 'Browse Morocco’s top rental options on RENTS.ma. Rent cars, homes, bikes, and more from a reliable platform that makes renting easy',

  keywords: 'Rentals in Morocco, Car rentals, Property rentals, Marrakech rentals, Casablanca rentals, Bike rentals',

  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon-32x32.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rents.ma/',
    title: 'RENTS.ma - Morocco’s Biggest Rental Marketplace',
    description: 'Find trusted rental options for cars, bikes, properties, and more in Morocco.',
    images: [
      {
        url: '/favicon.png', // Provide a high-quality image for Open Graph
        width: 512,
        height: 512,
        alt: 'RENTS.ma - Discover Morocco’s Leading Marketplace for Rentals',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RENTS.ma - Morocco’s Biggest Rental Marketplace',
    description: 'Find trusted rental options for cars, bikes, properties, and more in Morocco.',
    image: '/favicon.png', // A Twitter-specific image
  },

  alternates: {
    canonical: 'https://rents.ma',
    languages: {
      en: 'https://rents.ma/en',
      ar: 'https://rents.ma/ar',
      fr: 'https://rents.ma/fr',
    },
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

};

export const viewport = {

  width: 'device-width',

  themeColor: '#17c1e8',
  initialScale: 1.0,

};

export default function RootLayout({ children }) {


  const authToken = cookies().get("authToken")?.value;
  const initialAuthState = !!authToken; // Convert to boolean



  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "RENTS.ma",
    url: "https://rents.ma",
    logo: "https://rents.ma/favicon.png",
    description: "Morocco's Biggest marketplace for rentals including cars, properties, and more.",
    sameAs: [
      "https://facebook.com/profile.php?id=61556972157814",
      "https://instagram.com/rents.ma",
      "https://x.com/rents0ma",
      "https://pinterest.com/rents025",
      "https://www.youtube.com/@RENTS-ma",
      "https://www.linkedin.com/company/105228094",
    ],
  };



  return (
    <html lang="en">

      <body>


        <Script
          type="application/ld+json"
          id="structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />



        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-ZYRNGEDF1C"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-ZYRNGEDF1C');
          `}
        </Script>

            {/* Google Ads Tag */}
          <Script
            strategy="afterInteractive"
            src="https://www.googletagmanager.com/gtag/js?id=AW-17209854154"
          />
          <Script id="google-ads" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());

              gtag('config', 'AW-17209854154');
            `}
          </Script>




          <Script
            id="adsense-script"
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9668916780037634"
          />



        <ClientAnalytics />





                <ClientLayout lang="en" initialAuthState={initialAuthState} >
                  {children}
                </ClientLayout>




      </body>
    </html>
  );
}

RootLayout.propTypes = {
  children: PropTypes.node.isRequired,
};
