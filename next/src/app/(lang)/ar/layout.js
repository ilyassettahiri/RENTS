
import PropTypes from 'prop-types';

import Script from 'next/script';
import { cookies } from 'next/headers';

import ClientAnalytics from 'src/app/client-analytics';

import ClientLayout from 'src/app/client-layout';


export const metadata = {

  metadataBase: new URL('https://rents.ma'),
  title: 'السوق الرائد للإيجارات في المغرب - سيارات ودراجات وعقارات',
  description: 'استأجر بسهولة من السوق الرائد للإيجارات في المغرب مع خيارات واسعة تشمل السيارات، الدراجات، العقارات والمعدات. احصل على خدمات موثوقة وبشروط مرنة في المدن الكبرى.',
  keywords: 'الإيجارات في المغرب, إيجار السيارات, إيجار العقارات, إيجار الدراجات',

  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon-32x32.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',

  openGraph: {
    type: 'website',
    locale: 'ar_MA',
    url: 'https://rents.ma/ar',
    title: 'أكبر سوق للإيجارات في المغرب',
    description: 'اكتشف خيارات موثوقة للإيجار من سيارات ودراجات وعقارات وأكثر في المغرب.',
    images: [
      {
        url: '/favicon.png', // Provide a high-quality image for Open Graph
        width: 512,
        height: 512,
        alt: ' اكتشف أكبر سوق للإيجارات في المغرب',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'أكبر سوق للإيجارات في المغرب',
    description: 'اعثر على خيارات تأجير موثوقة للسيارات والدراجات والعقارات وغير ذلك في المغرب.',
    image: '/favicon.png', // A Twitter-specific image
  },

  alternates: {
    canonical: 'https://rents.ma/ar',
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
    url: "https://rents.ma/ar",
    logo: "https://rents.ma/favicon.png",
    description: 'أكبر سوق للإيجارات في المغرب، يضم سيارات وعقارات وغيرها.',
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
    url: 'https://rents.ma/ar',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://rents.ma/ar/search?query={search_term_string}',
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
        name: 'Home',
        item: 'https://rents.ma/ar',
      },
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
