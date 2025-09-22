
import PropTypes from 'prop-types';

import Script from 'next/script';
import { cookies } from 'next/headers';
import ClientAnalytics from 'src/app/client-analytics';

import ClientLayout from 'src/app/client-layout';


export const metadata = {

  metadataBase: new URL('https://rents.ma'),
  title: 'Le principal marché de location au Maroc',
  description: 'Le principal marché de location au Maroc. Trouvez et louez rapidement voitures, maisons, vélos et équipements grâce à un service sécurisé et fiable.',
  keywords: 'Locations au Maroc, Location de voitures, Location de motos, Location de propriétés, Casablanca, Marrakech',

  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon-32x32.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',

  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr',
    title: 'Le plus grand marché de location au Maroc',
    description: 'Trouvez des options de location fiables pour voitures, motos, propriétés et plus au Maroc.',
    images: [
      {
        url: '/favicon.png', // Provide a high-quality image for Open Graph
        width: 512,
        height: 512,
        alt: 'Découvrez le plus grand marché de location au Maroc',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Le plus grand marché de location au Maroc',
    description: 'Trouvez des locations fiables pour voitures, motos, propriétés et plus au Maroc.',
    image: '/favicon.png', // A Twitter-specific image
  },

  alternates: {
    canonical: 'https://rents.ma/fr',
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
    url: "https://rents.ma/fr",
    logo: "https://rents.ma/favicon.png",
    description: 'Le plus grand marché de location au Maroc : voitures, motos, propriétés, et plus.',
    sameAs: [
      "https://facebook.com/profile.php?id=61556972157814",
      "https://instagram.com/rents.ma",
      "https://x.com/rents0ma",
      "https://pinterest.com/rents025",
      "https://www.youtube.com/@RENTS-ma",
      "https://www.linkedin.com/company/105228094",
    ],

    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+212-631-724613',
        contactType: 'customer service',
        areaServed: 'MA',
        availableLanguage: ['English', 'French', 'Arabic'],
      },
    ],
  };


  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'RENTS.ma',
    url: 'https://rents.ma/fr',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://rents.ma/fr/search?query={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Acceuil',
        item: 'https://rents.ma/fr',
      },
    ],
  };


  return (
    <html lang="fr" dir="ltr">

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






                {/* Website + Sitelinks SearchBox JSON-LD */}
                <Script
                  type="application/ld+json"
                  id="website-ld"
                  dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
                />

                {/* BreadcrumbList JSON-LD */}
                <Script
                  type="application/ld+json"
                  id="breadcrumb-ld"
                  dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
                />



                <ClientLayout lang="fr" initialAuthState={initialAuthState} >
                  {children}
                </ClientLayout>




      </body>
    </html>
  );
}

RootLayout.propTypes = {
  children: PropTypes.node.isRequired,
};
