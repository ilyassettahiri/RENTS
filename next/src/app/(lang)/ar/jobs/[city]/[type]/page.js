import MainLayout from 'src/layouts/main';


import axios from 'axios';

import { cookies } from 'next/headers';


import JobsListViewType from 'src/sections/jobs-list/jobs-list-view-type';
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
  { value: 'morocco', label: 'جميع أنحاء المغرب' },
];
const getCityLabel = (city) => {
  const cityObj = cities.find((c) => c.value === city);
  return cityObj ? cityObj.label : city;
};

export async function generateMetadata({ params }) {
  const { city, type } = params;
  const cityLabel = getCityLabel(city);

  return {
    title: `${type} وظائف في ${cityLabel} - فرص العمل على Rents.ma`,
    description: `ابحث عن أفضل فرص العمل في مجال ${type} في ${cityLabel} على Rents.ma. تصفح الوظائف التي تتناسب مع مهاراتك وتواصل مع أصحاب العمل الموثوقين في ${cityLabel} لتطوير حياتك المهنية.`,
    keywords: `${type} وظائف في ${cityLabel}, قوائم وظائف ${type} في ${cityLabel}, فرص العمل في ${type} ${cityLabel}, وظائف ${type} في ${cityLabel}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/jobs/${city}/${type}`,
      title: `${type} وظائف في ${cityLabel} - فرص العمل على Rents.ma`,
      description: `اكتشف أحدث فرص العمل في مجال ${type} في ${cityLabel} على Rents.ma. اعثر على وظائف تتناسب مع مهاراتك وتواصل مع أصحاب العمل الموثوقين.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالوظائف إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `${type} وظائف في ${cityLabel} - فرص العمل على Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${type} وظائف في ${cityLabel} - فرص العمل على Rents.ma`,
      description: `اكتشف أفضل فرص العمل في مجال ${type} في ${cityLabel} على Rents.ma. اعثر على وظائف تتناسب مع مهاراتك وتواصل مع أصحاب العمل الموثوقين.`,
      image: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالوظائف إذا كانت متوفرة
    },
    alternates: {
      canonical: `https://rents.ma/ar/jobs/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/jobs/${city}/${type}`,
        ar: `https://rents.ma/ar/jobs/${city}/${type}`,
        fr: `https://rents.ma/fr/jobs/${city}/${type}`,
      },
    },
  };
}

export default async function JobsPageType  ({ params })  {
  const { city, type } = params;
  const cityLabel = getCityLabel(city);

  const seoTitle = `اكتشف أفضل وظائف ${type} في ${cityLabel} - طور مسيرتك المهنية مع Rents.ma`;

  const seoDescription = `تبحث عن وظائف ${type} في ${cityLabel}؟
  تصفح أحدث الفرص المهنية المصممة لمهاراتك على Rents.ma، المنصة الرائدة للتوظيف في المغرب.
  تواصل مع أصحاب العمل الموثوقين واكتشف وظائف ${cityLabel} بدوام كامل، جزئي، وفرص العمل الحر في ${cityLabel}.
  سواء كنت تبحث عن تطوير مهني أو بداية جديدة، يوفر لك Rents.ma وصولاً مباشرًا لأحدث الإعلانات الوظيفية.
  قدم طلبك مباشرة أو تواصل مع أصحاب العمل عبر ميزة الدردشة الآمنة لمزيد من التفاصيل.`;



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
        "name": "jobs",
        "item": `https://rents.ma/ar/jobs`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": cityLabel,
        "item": `https://rents.ma/ar/jobs/${city}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/ar/jobs/${city}/${type}`
      },

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchjob/${city}/${type}?page=1`;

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
          {/* بيانات منظمة خاصة بالوظائف */}
          <Script
            type="application/ld+json"
            id="jobs-type-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `${type} وظائف في ${cityLabel} - Rents.ma`,
                url: `https://rents.ma/ar/jobs/${city}/${type}`,
                description: `اكتشف أفضل فرص العمل في مجال ${type} في ${cityLabel} على Rents.ma. اعثر على وظائف تتناسب مع مهاراتك وتواصل مع أصحاب العمل الموثوقين.`,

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




          {/* عرض محتوى الوظائف حسب النوع */}
          <JobsListViewType listingData={listingData} params={params}   />
        </MainLayout>
      );



        } catch (error) {
          console.error('Error fetching Listing data:', error);


          return <JobsListViewType params={params} listingData={null} />;
  }

};

JobsPageType.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

