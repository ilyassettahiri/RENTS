
import PropTypes from 'prop-types';

import Script from 'next/script';
import { cookies } from 'next/headers';

import ClientLayout from 'src/app/client-layout';


export const metadata = {

  metadataBase: new URL('https://rents.ma'),
  title: 'RENTS.ma: اكتشف أكبر سوق للإيجارات في المغرب - سيارات، دراجات، عقارات والمزيد',
  description: 'استكشف RENTS.ma، السوق المغربي الأكبر للإيجارات حيث ستجد خيارات واسعة تتضمن السيارات، الدراجات، العقارات، وغيرها. اعثر على إيجارات موثوقة بمرونة عالية في أبرز المدن المغربية مثل مراكش، الدار البيضاء، وغيرها.',
  keywords: 'الإيجارات في المغرب, إيجار السيارات, إيجار العقارات, إيجار الدراجات',

  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon/favicon-32x32.png',
    apple: '/favicon/apple-touch-icon.png',
  },
  manifest: '/manifest.json',

  openGraph: {
    type: 'website',
    locale: 'ar_MA',
    url: 'https://rents.ma/ar',
    title: 'RENTS.ma - أكبر سوق للإيجارات في المغرب',
    description: 'اكتشف خيارات موثوقة للإيجار من سيارات ودراجات وعقارات وأكثر في المغرب.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png', // Provide a high-quality image for Open Graph
        width: 512,
        height: 512,
        alt: 'RENTS.ma - اكتشف أكبر سوق للإيجارات في المغرب',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RENTS.ma - أكبر سوق للإيجارات في المغرب',
    description: 'اعثر على خيارات تأجير موثوقة للسيارات والدراجات والعقارات وغير ذلك في المغرب.',
    image: '/favicon/android-chrome-512x512.png', // A Twitter-specific image
  },

  alternates: {
    canonical: 'https://rents.ma/ar',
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
    url: "https://rents.ma/ar",
    logo: "https://rents.ma/favicon/android-chrome-192x192.png",
    description: 'أكبر سوق للإيجارات في المغرب، يضم سيارات وعقارات وغيرها.',
    sameAs: [
      "https://facebook.com/profile.php?id=61556972157814",
      "https://instagram.com/rents.ma1",
      "https://twitter.com/rents_ma",
    ],
  };



  return (
    <html lang="ar" dir="rtl">

      <body>


        <Script
          type="application/ld+json"
          id="structured-data"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />







                <ClientLayout lang="ar" initialAuthState={initialAuthState} >
                  {children}
                </ClientLayout>




      </body>
    </html>
  );
}

RootLayout.propTypes = {
  children: PropTypes.node.isRequired,
};
