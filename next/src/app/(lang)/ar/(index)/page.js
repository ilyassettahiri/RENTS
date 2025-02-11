import MainLayout from 'src/layouts/main';

import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import HomeView from 'src/sections/home/home-view';

// ----------------------------------------------------------------------



export const metadata = {
  title: 'السوق الرائد للإيجارات في المغرب - سيارات ودراجات وعقارات',
  description: 'استأجر بسهولة من السوق الرائد للإيجارات في المغرب مع خيارات واسعة تشمل السيارات، الدراجات، العقارات والمعدات. احصل على خدمات موثوقة وبشروط مرنة في المدن الكبرى.',
  keywords: 'إيجارات في المغرب, إيجار سيارات, إيجار عقارات, إيجار دراجات, إيجار معدات, إيجارات مراكش, إيجارات الدار البيضاء',
  openGraph: {
    type: 'website',
    locale: 'ar_MA',
    url: 'https://rents.ma/ar',
    title: 'السوق الرئيسي للإيجارات في المغرب – سيارات وعقارات ودراجات',
    description: 'ابحث عن خيارات إيجار موثوقة للسيارات، الدراجات، العقارات، والمعدات في المغرب.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png', // صورة عالية الجودة لـ Open Graph
        width: 512,
        height: 512,
        alt: 'RENTS.ma - اكتشف السوق الرائد للإيجارات في المغرب',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'السوق الرئيسي للإيجارات في المغرب – سيارات وعقارات ودراجات',
    description: 'السوق الرئيسي للإيجارات في المغرب – سيارات وعقارات ودراجات',
    image: '/favicon/android-chrome-512x512.png', // صورة خاصة بـ Twitter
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

export default async function HomePage() {






  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const homeEndpoint = `${API_URL}/home`;
  const authToken = cookies().get('authToken')?.value;


  try {
    // Fetch data server-side with Axios
    const response = await axios.get(homeEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    // Extract and pass data to PrivacyView
    const homeData = response.data;




    return (
      <MainLayout headerOnDark>
        <Script
          type="application/ld+json"
          id="homepage-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: "الرئيسية - RENTS.ma",
              url: "https://rents.ma/ar",
              description:
                "اكتشف السوق الرائد للإيجارات في المغرب. ابحث عن سيارات، دراجات، عقارات، ومعدات للإيجار في مدن مثل مراكش والدار البيضاء.",
            }),
          }}
        />
        <HomeView homeData={homeData} />
      </MainLayout>
    );



  } catch (error) {


    return <HomeView homeData={null} />;
  }




}
