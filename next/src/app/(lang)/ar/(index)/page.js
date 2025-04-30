import MainLayout from 'src/layouts/main';

import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import HomeView from 'src/sections/home/home-view';

// ----------------------------------------------------------------------


const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0,0,0,0)',
  whiteSpace: 'nowrap',
  border: 0,
};

export const metadata = {
  title: 'السوق الرائد للإيجارات في المغرب - سيارات ودراجات وعقارات',
  description: 'استأجر بسهولة من السوق الرائد للإيجارات في المغرب مع خيارات واسعة تشمل السيارات، الدراجات، العقارات والمعدات. احصل على خدمات موثوقة وبشروط مرنة في المدن الكبرى.',
  robots: 'index,follow',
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
        alt: ' اكتشف السوق الرائد للإيجارات في المغرب',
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
              name: "الرئيسية",
              url: "https://rents.ma/ar",
              description:
                "اكتشف السوق الرائد للإيجارات في المغرب. ابحث عن سيارات، دراجات، عقارات، ومعدات للإيجار في مدن مثل مراكش والدار البيضاء.",
            }),
          }}
        />



           {/* 2) Organization JSON-LD */}
           <Script
        type="application/ld+json"
        id="homepage-organization-ld"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'RENTS.ma',
            url: 'https://rents.ma/ar',
            logo: 'https://rents.ma/favicon/android-chrome-512x512.png',
            sameAs: [
              'https://www.facebook.com/people/Rentsma/61556972157814/',
              'https://www.instagram.com/rents.ma1',
              'https://x.com/rents0ma',
            ],
            contactPoint: [
              {
                '@type': 'ContactPoint',
                telephone: '+212-631‑724613',
                contactType: 'customer service',
                areaServed: 'MA',
                availableLanguage: ['English', 'French', 'Arabic'],
              },
            ],
          }),
        }}
      />

      {/* 3) WebSite + Sitelinks SearchBox JSON-LD */}
      <Script
        type="application/ld+json"
        id="homepage-website-ld"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'RENTS.ma',
            url: 'https://rents.ma/ar',
            potentialAction: {
              '@type': 'SearchAction',
              target: 'https://rents.ma/ar/search?query={search_term_string}',
              'query-input': 'required name=search_term_string',
            },
          }),
        }}
      />

      {/* 4) BreadcrumbList JSON-LD */}
      <Script
        type="application/ld+json"
        id="homepage-breadcrumb-ld"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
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
          }),
        }}
      />



          {/* 5) Hidden SEO & A11y */}
          <h1 style={visuallyHidden}>
            السوق الرئيسي للإيجارات في المغرب
          </h1>
          <h2 style={visuallyHidden}>
            أكبر سوق للإيجار يغطي جميع الفئات وجميع المدن
          </h2>
          <h3 style={visuallyHidden}>
            إيجار سيارات · إيجار دراجات · إيجار عقارات · إيجار معدات · والمزيد
          </h3>
          <h4 style={visuallyHidden}>
            نخدم الدار البيضاء، مراكش، الرباط، أكادير، طنجة، فاس وأكثر من 150 مدينة مغربية
          </h4>
          <p style={visuallyHidden}>{`
            Rents.ma هو أكبر وأشمل سوق للإيجارات في المغرب، يربط بين آلاف الملاك والمستأجرين في كافة المدن والقرى، من شوارع الدار البيضاء النابضة بالحياة إلى كثبان صحراء مرزڤة. سواء كنت تحتاج إلى استئجار سيارة لرحلة عمل في الرباط أو إيجار دراجة نارية للتجول في المدينة القديمة بمراكش، أو دراجة هوائية للتنزه على كورنيش أكادير، فإن Rents.ma يوفر لك وصولاً فورياً إلى آلاف الإعلانات.

            في قسم السيارات، يمكنك العثور على سيارات صغيرة واقتصادية، سيارات عائلية، سيارات دفع رباعي متينة، وحتى سيارات فاخرة وموديلات رياضية. خيارات إيجار السيارات متاحة بالساعة واليوم والأسبوع، مع أسعار شفافة وتقويمات توفر الحالة الحية لمنع الحجز المزدوج.

            إيجار الدراجات والسكوترات مثالي للاستكشاف الحر؛ اختر من بين الدراجات الكهربائية التقليدية أو الدراجات الصغيرة السكوتر لتجنب الازدحام داخل المدن. يوفر قسم الدراجات النارية موديلات كلاسيكية وعصرية للتجول السريع والمريح.

            عندما يتعلق الأمر بالإقامة، يقدم Rents.ma إيجارات عقارية متنوعة تشمل الشقق والفيلا والرياض والمنازل. احجز فيلا مطلة على البحر في الصويرة، أو رياض تقليدي في فاس، أو شقة عصرية في قلب الدار البيضاء. تتميز كل قائمة بصور عالية الجودة وقوائم المرافق وتقييمات الملاك.

            لفعالياتك ومشاريعك، يوفر القسم المهني إيجارات المعدات مثل الأدوات الكهربائية والميكانيكية ونظارات الضغط والمولدات والسلالم. يمكن للمقاولين والهواة العثور على المعدات المناسبة لأي مهمة.

            لمحبي الرياضات البحرية، هناك تأجير ألواح ركوب الأمواج والدراجات المائية في الداخلة والصويرة، وتأجير القوارب للصيد والترفيه. تشمل الخيارات أيضًا الكاياك والوقوف على الألواح وركوب الشراعية.

            في عالم التقنية والإعلام، يمكنك استئجار كاميرات DSLR والدرونز والتصوير الجوي وأجهزة الكمبيوتر المحمولة والأجهزة اللوحية وأنظمة الصوت للفعاليات أو الإنتاج الإعلامي.

            تغطي الإيجارات الحفلات والمؤتمرات الخيام والكراسي والطاولات والإضاءة وأنظمة الصوت والديكور، لضمان نجاح مناسباتك بكل احترافية.

            تتميز خدمات الرياضة والترفيه بإيجارات أندية الجولف ومضارب التنس وكرة القدم والمعدات الرياضية المنزلية، مما يلبي احتياجات عشاق الأنشطة البدنية.

            يغطي Rents.ma أكثر من 150 مدينة مثل الدار البيضاء، مراكش، الرباط، طنجة، أكادير، فاس، الداخلة، العيون، ورزازات، شفشاون، تارودانت، تطوان، مكناس، الجديدة، آسفي، بني ملال، خريبكة، الناظور، وجدة، سطات وغيرها.

            نضمن الثقة من خلال التحقق من الملاك، ودفع آمن، وتقويمات متوفرة في الوقت الحقيقي، وخيارات تأمين اختيارية، ودعم متعدد اللغات بالفرنسية والإنجليزية والعربية. اقرأ التقييمات الحقيقية، وقارن الأسعار، واحجز في دقائق.

            انضم إلى ثورة الإيجار في المغرب مع Rents.ma—ابحث عن إيجار السيارات والتسكوترات والدراجات والعقارات والمعدات والمزيد اليوم.
                  `}
          </p>





        <HomeView homeData={homeData} />
      </MainLayout>
    );



  } catch (error) {


    return <HomeView homeData={null} />;
  }




}
