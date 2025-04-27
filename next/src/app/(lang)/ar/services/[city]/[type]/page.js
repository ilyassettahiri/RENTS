
import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import ServicesListViewType from 'src/sections/services-list/services-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------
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
  { value: 'all-morocco', label: 'جميع أنحاء المغرب' },
];


const getCityLabel = (city) => {
  const cityObj = cities.find((c) => c.value === city);
  return cityObj ? cityObj.label : city;
};



export async function generateMetadata({ params }) {
  const { city, type } = params;
  const cityLabel = getCityLabel(city);

  return {
    title: `توظيف خدمات مهنية ${type} في ${cityLabel} - مقدمو خدمات موثوقون على Rents.ma`,
    description: `هل تحتاج إلى خدمات ${type} موثوقة في ${cityLabel}؟ يربطك Rents.ma مع محترفين موثوقين جاهزين لتلبية احتياجاتك.`,
    keywords: `خدمات ${type} مهنية في ${cityLabel}, خدمات ${type} ${cityLabel}, مقدمو خدمات ${type} موثوقون ${cityLabel}, توظيف ${type} في ${cityLabel}, ${type} على Rents.ma`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/services/${city}/${type}`,
      title: `توظيف خدمات مهنية ${type} في ${cityLabel} - مقدمو خدمات موثوقون على Rents.ma`,
      description: `ابحث عن خدمات ${type} موثوقة في ${cityLabel} على Rents.ma. تواصل مع محترفين مهرة لتلبية احتياجاتك.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالنوع أو صورة عامة
          width: 1200,
          height: 630,
          alt: `توظيف خدمات مهنية ${type} في ${cityLabel} - مقدمو خدمات موثوقون على Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `توظيف خدمات مهنية ${type} في ${cityLabel} - مقدمو خدمات موثوقون على Rents.ma`,
      description: `ابحث عن خدمات ${type} موثوقة في ${cityLabel} على Rents.ma. تواصل مع محترفين مهرة لتلبية احتياجاتك.`,
      image: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالنوع أو صورة عامة
    },
    alternates: {
      canonical: `https://rents.ma/ar/services/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/services/${city}/${type}`,
        ar: `https://rents.ma/ar/services/${city}/${type}`,
        fr: `https://rents.ma/fr/services/${city}/${type}`,
      },
    },
  };
}

export default async function ServicesPageType  ({ params })  {
  const { city, type } = params;
  const cityLabel = getCityLabel(city);


  const seoTitle = `استأجر خدمات ${type} الاحترافية في ${cityLabel} - خبراء موثوقون على Rents.ma`;

  const seoDescription = `تبحث عن خدمات ${type} موثوقة في ${cityLabel}؟
  يقدم لك Rents.ma قائمة بأفضل المهنيين المتخصصين في ${type} لتلبية احتياجاتك.
  سواء كنت بحاجة إلى خدمات صيانة منزلية، تخطيط فعاليات، دعم فني أو خدمات مهنية متخصصة،
  ستجد مقدمي خدمات موثوقين في ${cityLabel}. اكتشف الخبراء المعتمدين، قارن الخدمات، واحجز بسهولة عبر Rents.ma.
  تواصل مباشرة مع مقدمي الخدمات عبر الهاتف أو استخدم ميزة الدردشة الآمنة لحجز سلس وآمن.`;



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
        "name": "services",
        "item": `https://rents.ma/ar/services`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": cityLabel,
        "item": `https://rents.ma/ar/services/${city}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/ar/services/${city}/${type}`
      },

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchservice/${city}/${type}?page=1`;

  const authToken = cookies().get('authToken')?.value;


  try {
    // Fetch job data server-side
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    const listingData = response.data;




      return (
        <MainLayout headerOnDark headerColor="white">
          {/* Page-Specific Structured Data */}
          <Script
            type="application/ld+json"
            id="services-type-page-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `خدمات ${type} في ${cityLabel} | Rents.ma`,
                url: `https://rents.ma/ar/services/${city}/${type}`,
                description: `ابحث عن خدمات ${type} موثوقة في ${cityLabel} على Rents.ma. تواصل مع محترفين مهرة لتلبية احتياجاتك.`,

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





          {/* Render Type-Specific Content */}
          <ServicesListViewType listingData={listingData} params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
        </MainLayout>
      );



        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <ServicesListViewType params={params} listingData={null} />;
  }

};

ServicesPageType.propTypes = {
  params: PropTypes.shape({
    // Add the necessary params validation
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

