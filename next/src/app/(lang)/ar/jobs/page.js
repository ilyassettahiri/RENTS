import MainLayout from 'src/layouts/main';

import axios from 'axios';

import { cookies } from 'next/headers';

import JobsView from 'src/sections/jobs-list/jobs-list-view';
import Script from 'next/script';

// ----------------------------------------------------------------------
const topCitiesInMorocco = [
  { name: 'Casablanca', url: 'casablanca' },
  { name: 'Rabat', url: 'rabat' },
  { name: 'Marrakech', url: 'marrakech' },
  { name: 'Tangier', url: 'tangier' },
  { name: 'Fes', url: 'fes' },
  { name: 'Agadir', url: 'agadir' },
  { name: 'Oujda', url: 'oujda' },
  { name: 'Meknes', url: 'meknes' },
  { name: 'Tetouan', url: 'tetouan' },
  { name: 'Kenitra', url: 'kenitra' },
];

// Generate structured data for cities
const generateCityJobsListItems = (cities) =>
  cities.map((city, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `Jobs in ${city.name}`,
    url: `https://rents.ma/en/jobs/${city.url}`,
}));


export async function generateMetadata() {
  return {
    title: 'وظائف في المغرب - ابحث عن فرص عمل على Rents.ma',
    description:
      'استكشف مجموعة واسعة من فرص العمل عبر المغرب على Rents.ma. اكتشف الوظائف في صناعات مختلفة وتواصل مع أفضل أصحاب العمل في جميع أنحاء البلاد. ابدأ بحثك عن وظيفة اليوم!',
    keywords: 'وظائف في المغرب, التوظيف في المغرب, فرص العمل, صناعات المغرب, وظائف على Rents.ma',
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: 'https://rents.ma/ar/jobs',
      title: 'وظائف في المغرب - ابحث عن فرص عمل على Rents.ma',
      description:
        'اكتشف أحدث فرص العمل في المغرب. ابحث عن وظائف في صناعات متنوعة وتواصل مع أفضل أصحاب العمل.',
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالوظائف إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: 'وظائف في المغرب - ابحث عن فرص عمل على Rents.ma',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'وظائف في المغرب - ابحث عن فرص عمل على Rents.ma',
      description:
        'استكشف فرص العمل في المغرب. تواصل مع أفضل أصحاب العمل وابدأ رحلتك المهنية مع Rents.ma.',
      image: '/favicon/android-chrome-512x512.png', // استبدل بصورة خاصة بالوظائف إذا كانت متوفرة
    },
    alternates: {
      canonical: 'https://rents.ma/ar/jobs',
      languages: {
        en: 'https://rents.ma/en/jobs',
        ar: 'https://rents.ma/ar/jobs',
        fr: 'https://rents.ma/fr/jobs',
      },
    },
  };
}

export default async function JobsPage() {



  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "home",
        "item": "https://rents.ma/ar"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "jobs",
        "item": `https://rents.ma/ar/jobs`
      },

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/job/search?page=1`;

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
              id="jobs-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: 'وظائف في المغرب - Rents.ma',
                  url: 'https://rents.ma/ar/jobs',
                  description:
                    'استكشف مجموعة واسعة من فرص العمل في المغرب. اكتشف الوظائف في صناعات متنوعة وتواصل مع أفضل أصحاب العمل.',
                  mainEntity: {
                    "@type": "ItemList",
                    itemListElement: generateCityJobsListItems(topCitiesInMorocco),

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




            {/* عرض محتوى الوظائف */}
            <JobsView listingData={listingData}/>
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <JobsView listingData={null} />;
  }

}
