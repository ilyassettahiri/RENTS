
import PropTypes from 'prop-types';

import Script from 'next/script';
import { cookies } from 'next/headers';

import ClientLayout from 'src/app/client-layout';


export const metadata = {

  metadataBase: new URL('https://rents.ma'),
  title: 'RENTS.ma: Découvrez le plus grand marché de location au Maroc - Voitures, Motos, Propriétés & Plus',
  description: 'Explorez RENTS.ma, le principal marché de location au Maroc proposant des voitures, motos, propriétés et plus. Trouvez des locations fiables à Casablanca, Marrakech, et au-delà.',
  keywords: 'Locations au Maroc, Location de voitures, Location de motos, Location de propriétés, Casablanca, Marrakech',

  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon/favicon-32x32.png',
    apple: '/favicon/apple-touch-icon.png',
  },
  manifest: '/manifest.json',

  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr',
    title: 'RENTS.ma - Le plus grand marché de location au Maroc',
    description: 'Trouvez des options de location fiables pour voitures, motos, propriétés et plus au Maroc.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png', // Provide a high-quality image for Open Graph
        width: 512,
        height: 512,
        alt: 'RENTS.ma - Découvrez le plus grand marché de location au Maroc',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RENTS.ma - Le plus grand marché de location au Maroc',
    description: 'Trouvez des locations fiables pour voitures, motos, propriétés et plus au Maroc.',
    image: '/favicon/android-chrome-512x512.png', // A Twitter-specific image
  },

  alternates: {
    canonical: 'https://rents.ma/fr',
    languages: {
      en: 'https://rents.ma/en',
      ar: 'https://rents.ma/ar',
      fr: 'https://rents.ma/fr',
    },
  },

};

export const viewport = {

  width: 'device-width',

  themeColor: '#17c1e8',
  initialScale: 1.0,
  maximumScale: 1.0,
  userScalable: false, // Prevent user scaling
};

export default function RootLayout({ children }) {


  const authToken = cookies().get("authToken")?.value;
  const initialAuthState = !!authToken; // Convert to boolean



  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "RENTS.ma",
    url: "https://rents.ma/fr",
    logo: "https://rents.ma/favicon/android-chrome-192x192.png",
    description: 'Le plus grand marché de location au Maroc : voitures, motos, propriétés, et plus.',
    sameAs: [
      "https://facebook.com/profile.php?id=61556972157814",
      "https://instagram.com/rents.ma1",
      "https://twitter.com/rents_ma",
    ],
  };



  return (
    <html lang="fr">

      <body>


        <Script
          type="application/ld+json"
          id="structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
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
