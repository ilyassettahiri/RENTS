import MainLayout from 'src/layouts/main';

import { notFound } from 'next/navigation';


import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import JobPageView from 'src/sections/job-page/job-page-view';
import PropTypes from 'prop-types';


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
  const { city, type } = params;
  const cityLabel = getCityLabel(city);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/jobs/${params.url}`;

  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image
  let listingTitle = `${type} Job in ${cityLabel} - Apply on Rents.ma`; // Default title
  let listingDescription = `Discover this ${type} job opportunity in ${cityLabel} on Rents.ma. View all job details, requirements, and connect with the hiring company to take the next step in your career.`;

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
    description: `اكتشف فرصة عمل ${type} في ${cityLabel}, ${listingDescription}`,


    keywords: `${type} وظيفة في ${cityLabel}, فرصة عمل ${type} في ${cityLabel}, وظائف ${type} في ${cityLabel}, تفاصيل وظيفة ${type} في ${cityLabel}`,
    openGraph: {
      type: 'article',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/jobs/${city}/${type}/${params.url}`,

      title: `${listingTitle}`,
      description: `اكتشف فرصة عمل ${type} في ${cityLabel}, ${listingDescription}`,

      images: [
        {
          url: listingPicture, // استبدل بصورة خاصة بالوظائف إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `${type} وظيفة في ${cityLabel} - قدم الآن على Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle}`,
      description: `اكتشف فرصة عمل ${type} في ${cityLabel}, ${listingDescription}`,

      image: listingPicture, // استبدل بصورة خاصة بالوظائف إذا كانت متوفرة
    },
    alternates: {
      canonical: `https://rents.ma/ar/jobs/${city}/${type}/${params.url}`,
      languages: {
        en: `https://rents.ma/en/jobs/${city}/${type}/${params.url}`,
        ar: `https://rents.ma/ar/jobs/${city}/${type}/${params.url}`,
        fr: `https://rents.ma/fr/jobs/${city}/${type}/${params.url}`,
      },
    },
  };
}

export default async function JobPage({ params }) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const jobEndpoint = `${API_URL}/jobs/${params.url}`;
  const { city, type, url } = params;
  const cityLabel = getCityLabel(city);

  const authToken = cookies().get('authToken')?.value;


  try {
    // Fetch job data server-side
    const response = await axios.get(jobEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    const jobData = response.data;


    if (!jobData) {
      notFound();
    }

    const attributes = jobData?.data?.attributes || {};
    const listingTitle = attributes.title;

    // Use attributes.enddate or fallback to 30 days from now
    const validThrough = attributes.enddate || new Date(new Date().setDate(new Date().getDate() + 30)).toISOString();

    // Construct the baseSalary using either specifications.salary or attributes.price
    const salaryValue = attributes.specifications?.salary || attributes.price;
    const baseSalary = salaryValue
      ? {
          "@type": "MonetaryAmount",
          "currency": attributes.currency || "MAD",
          "value": {
            "@type": "QuantitativeValue",
            "value": salaryValue,
            "unitText": "MONTH"
          }
        }
      : undefined;

    // Use seller info from attributes.seller (if provided in your API)
    const seller = attributes.seller || {};

    const seoDescription = `هل تبحث عن أفضل فرص العمل في ${cityLabel}؟
    تصفح أفضل وظائف ${type} مثل "${listingTitle}" حصريًا على Rents.ma،
    المنصة الرائدة لنشر الوظائف الموثوقة في المغرب. اكتشف خيارات مهنية مثيرة،
    قارن الرواتب، وتقدم مباشرة إلى أصحاب العمل الموثوقين. سواء كنت تبحث عن وظيفة بدوام كامل،
    جزئي، أو عمل حر، يربطك Rents.ma بشركات موثوقة في ${cityLabel}.
    تواصل مع صاحب العمل مباشرة أو استخدم ميزة الدردشة الآمنة لمزيد من التفاصيل والتقديم بسهولة.`;

    const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';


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
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/ar/jobs/${city}/${type}/${url}`
        }
      ]
    };


    return (
      <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="job-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "JobPosting",
              "title": attributes.title ,
              "description": stripHtmlTags(attributes.description),
              "employmentType": attributes.specifications?.employment_type || "Full-time",
              "datePosted": attributes.created_at || new Date().toISOString(),
              "validThrough": validThrough,
              "hiringOrganization": {
                "@type": "Organization",
                "name": seller.name || "Unknown Company",
                "sameAs": "rents.ma"
              },
              "jobLocation": {
                "@type": "Place",
                "address": {
                  "@type": "PostalAddress",
                  "streetAddress": attributes.address || "",
                  "addressLocality": attributes.city || city,
                  "addressRegion": attributes.city || "",
                  "postalCode": attributes.zip || "",
                  "addressCountry": attributes.country || "Morocco"
                }
              },
              ...(baseSalary ? { "baseSalary": baseSalary } : {}),

              "url": `https://rents.ma/ar/jobs/${city}/${url}`,
              "image": attributes.picture ? imageBaseUrl + attributes.picture  : null,




            })
          }}
        />





        <Script
          type="application/ld+json"
          id="breadcrumb-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbSchema),
          }}
        />




        <JobPageView params={params} jobData={jobData} />
      </MainLayout>
    );

  } catch (error) {
    console.error('Error fetching job data:', error);

    // Pass null to JobPageView in case of an error
    return <JobPageView params={params} jobData={null} />;
  }
}

JobPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
