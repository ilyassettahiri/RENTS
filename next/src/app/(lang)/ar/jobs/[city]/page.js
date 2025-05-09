import MainLayout from 'src/layouts/main';

import axios from 'axios';

import { cookies } from 'next/headers';


import JobsListViewCity from 'src/sections/jobs-list/jobs-list-view-city';
import PropTypes from 'prop-types';
import Script from 'next/script';


function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, '');
}

function generateJobItemListStructuredData(listingData, city) {

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  const itemList = listingData.data.map((job, index) => {
    const {
      title,
      description,
      created_at,
      url,
      specifications,
      price,
      currency,
      address,
      picture,
      zip,
      country,
      seller
    } = job.attributes;

    // Use the job's enddate as validThrough or default to 30 days from now
    const validThrough = job.attributes.enddate || new Date(new Date().setDate(new Date().getDate() + 30)).toISOString();

    // Calculate baseSalary if salary info is provided; fallback to price if available.
    const salaryValue = specifications?.salary || price;
    const baseSalary = salaryValue ? {
      "@type": "MonetaryAmount",
      "currency": currency || "MAD",
      "value": {
        "@type": "QuantitativeValue",
        "value": salaryValue,
        "unitText": "MONTH"
      }
    } : undefined;

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "JobPosting",
        "title": title,
        "description": stripHtmlTags(description),
        "employmentType": specifications?.employment_type || "Full-time",
        "datePosted": created_at,
        "validThrough": validThrough,
        "hiringOrganization": {
          "@type": "Organization",
          "name": seller?.name || "Unknown Company",
          "sameAs": "https://rents.ma"
        },
        "jobLocation": {
          "@type": "Place",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": address || "",
            "addressLocality": city,
            "postalCode": zip || "",
            "addressCountry": country || "Morocco"
          }
        },
        ...(baseSalary ? { "baseSalary": baseSalary } : {}),
        "url": `https://rents.ma/ar/jobs/${city}/${url}`,
        "image": picture ? imageBaseUrl + picture : null,

      }
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": itemList
  };
}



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
  const { city } = params;
  const cityLabel = getCityLabel(city);

  return {
    title: `وظائف في ${cityLabel} - ابحث عن فرص العمل على Rents.ma`,
    description: `استكشف أحدث فرص العمل في ${cityLabel} على Rents.ma. اكتشف الوظائف في صناعات مختلفة وتواصل مع أفضل أصحاب العمل في ${cityLabel}. ابدأ بحثك عن وظيفة اليوم!`,
    keywords: `وظائف في ${cityLabel}, فرص العمل في ${cityLabel}, وظائف في ${cityLabel}, قوائم وظائف في ${cityLabel}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/jobs/${city}`,
      title: `وظائف في ${cityLabel} - ابحث عن فرص العمل على Rents.ma`,
      description: `اكتشف أفضل فرص العمل في ${cityLabel}. استكشف صناعات مختلفة وتواصل مع أفضل أصحاب العمل على Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالوظائف إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `وظائف في ${cityLabel} - ابحث عن فرص العمل على Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `وظائف في ${cityLabel} - ابحث عن فرص العمل على Rents.ma`,
      description: `استكشف فرص العمل في ${cityLabel}. اكتشف الوظائف في صناعات متنوعة وتواصل مع أفضل أصحاب العمل.`,
      image: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالوظائف إذا كانت متوفرة
    },
    alternates: {
      canonical: `https://rents.ma/ar/jobs/${city}`,
      languages: {
        en: `https://rents.ma/en/jobs/${city}`,
        ar: `https://rents.ma/ar/jobs/${city}`,
        fr: `https://rents.ma/fr/jobs/${city}`,
      },
    },
  };
}

export default async function JobsPageCity  ({ params })  {
  const { city } = params;
  const cityLabel = getCityLabel(city);


  const seoTitle = `استكشف فرص العمل في ${cityLabel} - ابحث عن وظيفتك التالية على Rents.ma`;

  const seoDescription = `تبحث عن أفضل فرص العمل في ${cityLabel}؟
  اكتشف مجموعة متنوعة من فرص العمل على Rents.ma، بما في ذلك الوظائف بدوام كامل، ودوام جزئي، وأعمال حرة في مختلف القطاعات.
  استكشف فرص العمل في مجالات مثل التكنولوجيا، الضيافة، التعليم، والمزيد.
  تواصل مع أفضل أصحاب العمل والموظفين الموثوقين.
  ابحث عن الوظائف، قارن العروض، وتقدم مباشرة من خلال Rents.ma لتجربة بحث آمنة وسهلة.`;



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

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/searchjob/${city}?page=1`;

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

    const jobItemListStructuredData = generateJobItemListStructuredData(listingData, city);



        return (
          <MainLayout headerOnDark headerColor="white">
            {/* بيانات منظمة خاصة بالوظائف */}
            <Script
              type="application/ld+json"
              id="jobs-city-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: `وظائف في ${cityLabel} - Rents.ma`,
                  url: `https://rents.ma/ar/jobs/${city}`,
                  description: `اكتشف فرص العمل في ${cityLabel} عبر صناعات متنوعة. تواصل مع أفضل أصحاب العمل واكتشف خطوتك المهنية التالية.`,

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



              {/* Job Carousel Structured Data */}
              <Script
                type="application/ld+json"
                id="jobs-itemlist-structured-data"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify(jobItemListStructuredData),
                }}
              />

            {/* عرض محتوى الوظائف في المدينة */}
            <JobsListViewCity listingData={listingData} params={params}   />
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <JobsListViewCity params={params} listingData={null} />;
  }

};

JobsPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};

