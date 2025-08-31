import MainLayout from 'src/layouts/main';


import { notFound } from 'next/navigation';


import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import ExcursionPageView from 'src/sections/excursion-page/excursion-page-view';
import PropTypes from 'prop-types';

// ----------------------------------------------------------------------
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}


const cities = [
  { value: 'casablanca', label: 'الدار البيضاء' },
  { value: 'marrakech', label: 'مراكش' },
  { value: 'fes', label: 'فاس' },
  { value: 'sale', label: 'سلا' },
  { value: 'tangier', label: 'طنجة' },
  { value: 'rabat', label: 'الرباط' },
  { value: 'meknes', label: 'مكناس' },
  { value: 'oujda', label: 'وجدة' },
  { value: 'kenitra', label: 'القنيطرة' },
  { value: 'agadir', label: 'أكادير' },
  { value: 'tetouan', label: 'تطوان' },
  { value: 'safi', label: 'آسفي' },
  { value: 'temara', label: 'تمارة' },
  { value: 'inzegan', label: 'إنزكان' },
  { value: 'mohammedia', label: 'المحمدية' },
  { value: 'laayoune', label: 'العيون' },
  { value: 'khouribga', label: 'خريبكة' },
  { value: 'beni-mellal', label: 'بني ملال' },
  { value: 'el-jadida', label: 'الجديدة' },
  { value: 'taza', label: 'تازة' },
  { value: 'ait-melloul', label: 'آيت ملول' },
  { value: 'nador', label: 'الناظور' },
  { value: 'settat', label: 'سطات' },
  { value: 'ksar-el-kbir', label: 'القصر الكبير' },
  { value: 'larache', label: 'العرائش' },
  { value: 'khemisset', label: 'الخميسات' },
  { value: 'guelmim', label: 'كلميم' },
  { value: 'berrechid', label: 'برشيد' },
  { value: 'wad-zam', label: 'وادي زم' },
  { value: 'fikih-ben-saleh', label: 'الفقيه بن صالح' },
  { value: 'taourirt', label: 'تاوريرت' },
  { value: 'berkane', label: 'بركان' },
  { value: 'sidi-slimane', label: 'سيدي سليمان' },
  { value: 'errachidia', label: 'الرشيدية' },
  { value: 'sidi-kacem', label: 'سيدي قاسم' },
  { value: 'khenifra', label: 'خنيفرة' },
  { value: 'tifelt', label: 'تيفلت' },
  { value: 'ouarzazate', label: 'ورزازات' },
  { value: 'zagora', label: 'زاكورة' },
  { value: 'taghazout', label: 'تغازوت' },
  { value: 'essaouira', label: 'الصويرة' },
  { value: 'taroudant', label: 'تارودانت' },
  { value: 'el-kelaa-des-sraghna', label: 'قلعة السراغنة' },
  { value: 'oulad-teima', label: 'أولاد تايمة' },
  { value: 'youssoufia', label: 'اليوسفية' },
  { value: 'sefrou', label: 'صفرو' },
  { value: 'ben-guerir', label: 'بن جرير' },
  { value: 'tan-tan', label: 'طانطان' },
  { value: 'ouazzane', label: 'وزان' },
  { value: 'guercif', label: 'جرسيف' },
  { value: 'dakhla', label: 'الداخلة' },
  { value: 'hoceima', label: 'الحسيمة' },
  { value: 'morocco', label: 'جميع أنحاء المغرب' },
];

const getCityLabel = (city) => {
  const cityObj = cities.find((c) => c.value === city);
  return cityObj ? cityObj.label : city;
};


export async function generateMetadata({ params }) {
  const { city, type, url } = params;

  const cityLabel = getCityLabel(city);


  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const listingEndpoint = `${API_URL}/excursions/${params.url}`;

  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image
  let listingTitle = `Hire ${type} in ${cityLabel} - Trusted Services on Rents.ma`; // Default title
  let listingDescription = `Discover all the details about ${type} services in ${cityLabel}. Connect with trusted providers on Rents.ma for reliable and professional services.`;

  try {
    // Fetch the listing data
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    const listingData = response.data;

    listingTitle = listingData?.data?.attributes?.title || listingTitle;
    const rawDescription = listingData?.data?.attributes?.description || '';
    const plainDescription = stripHtmlTags(rawDescription); // Remove HTML tags
    listingDescription = plainDescription.substring(0, 120).trim() || listingDescription; // First 300 characters


    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${listingData?.data?.attributes?.picture || '/favicon/android-chrome-512x512.png'}`;
  } catch (error) {
    console.error('Error fetching listing data for metadata:', error);
  }


  return {

    title: `${listingTitle}`,
    description: `${listingDescription}`,

    keywords: `${type} في ${cityLabel}, توظيف ${type} في ${cityLabel}, خدمات ${type} موثوقة ${cityLabel}, محترفو ${type} ${cityLabel}, ${type} على Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/excursions/${city}/${type}/${url}`,

      title: `${listingTitle}`,
      description: `${listingDescription}`,

      images: [
        {
          url: listingPicture, // استبدل بصورة خاصة بالنوع أو صورة عامة
          width: 1200,
          height: 630,
          alt: `توظيف ${type} في ${cityLabel} - خدمات موثوقة على Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle}`,
      description: `${listingDescription}`,

      image: listingPicture, // استبدل بصورة خاصة بالنوع أو صورة عامة
    },
    alternates: {
      canonical: `https://rents.ma/ar/excursions/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/excursions/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/excursions/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/excursions/${city}/${type}/${url}`,
      },
    },
  };
}

export default async function ExcursionPage({ params }) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const serviceEndpoint = `${API_URL}/excursions/${params.url}`;
  const { city, type, url } = params;
  const authToken = cookies().get('authToken')?.value;
  const cityLabel = getCityLabel(city);

  try {
    // Fetch service data server-side
    const response = await axios.get(serviceEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    const serviceData = response.data;

    if (!serviceData) {
      notFound();
    }

    const listingTitle = serviceData?.data?.attributes?.title;
    const seoDescription = `هل تبحث عن أفضل خدمات ${type} في ${cityLabel}؟
    اكتشف أفضل مقدمي الخدمات المحترفين مثل "${listingTitle}" حصريًا على Rents.ma،
    المنصة الرائدة للخدمات الموثوقة في المغرب. ابحث عن مقدمي خدمات ${type} المميزين،
    قارن الخيارات، واختر الأنسب لاحتياجاتك. سواء كنت تبحث عن خدمات شخصية، تحسين المنزل،
    أو خبرة مهنية، فإن Rents.ma يوصلك مع مقدمي الخدمات الموثوقين في ${cityLabel}.
    تواصل مع مقدم الخدمة مباشرة عبر الهاتف أو استخدم ميزة الدردشة الآمنة للاستفسار والحجز بسهولة.`;





    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://rents.ma/ar"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "excursions",
          "item": `https://rents.ma/ar/excursions`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": cityLabel,
          "item": `https://rents.ma/ar/excursions/${city}`
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": type,
          "item": `https://rents.ma/ar/excursions/${city}/${type}`
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/ar/excursions/${city}/${type}/${url}`
        }
      ]
    };




    return (
      <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="service-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Service",
              name: `${type} في ${cityLabel}`,
              description: `تفاصيل عن خدمات ${type} في ${cityLabel}. تواصل مع مقدمي الخدمات الموثوقين على Rents.ma.`,
              provider: {
                "@type": "Organization",
                name: "RENTS.ma",
                url: "https://rents.ma",
              },
              areaServed: city,
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `https://rents.ma/ar/excursions/${city}/${type}/${url}`,
              },
            }),
          }}
        />




        <Script
          type="application/ld+json"
          id="breadcrumb-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbSchema),
          }}
        />




          {/* LocalBusiness Structured Data */}
          <Script
            type="application/ld+json"
            id="local-business-schema"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "LocalBusiness",
                "name": serviceData?.data?.attributes?.seller?.name || "RENTS.ma",
                "address": {
                  "@type": "PostalAddress",
                  "streetAddress": serviceData?.data?.attributes?.address || "No Address Provided",
                  "addressLocality": serviceData?.data?.attributes?.city || city,
                  // If you have a region property, replace the value below accordingly.
                  "addressRegion": serviceData?.data?.attributes?.city || "",
                  "postalCode": serviceData?.data?.attributes?.zip || "No Postal Code",
                  "addressCountry": serviceData?.data?.attributes?.country || "MA"
                },
                "url": `https://rents.ma/ar/excursions/${city}/${type}/${url}`,
                "telephone": serviceData?.data?.attributes?.phone ? `+212${serviceData?.data?.attributes?.phone}` : ""
              })
            }}
          />





        <ExcursionPageView params={params} serviceData={serviceData} />
      </MainLayout>
    );

  } catch (error) {
    console.error('Error fetching service data:', error);

    // Pass null to ServicePageView in case of an error
    return <ExcursionPageView params={params} serviceData={null} />;
  }
}

ExcursionPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
