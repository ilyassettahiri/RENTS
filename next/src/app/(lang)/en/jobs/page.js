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
    title: 'Jobs in Morocco - Find Employment Opportunities on Rents.ma',
    description:
      'Explore a wide range of job opportunities across Morocco on Rents.ma. Discover positions in various industries and connect with top employers nationwide. Start your job search today!',
    keywords: 'Jobs in Morocco, Employment in Morocco, Job opportunities, Morocco industries, Careers on Rents.ma',
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: 'https://rents.ma/en/jobs',
      title: 'Jobs in Morocco - Find Employment Opportunities on Rents.ma',
      description:
        'Discover the latest job opportunities across Morocco. Find positions in various industries and connect with top employers.',
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a jobs-specific or generic image
          width: 1200,
          height: 630,
          alt: 'Jobs in Morocco - Find Employment Opportunities on Rents.ma',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Jobs in Morocco - Find Employment Opportunities on Rents.ma',
      description:
        'Explore job opportunities across Morocco. Connect with top employers and start your career journey with Rents.ma.',
      image: '/favicon/android-chrome-512x512.png', // Replace with a jobs-specific or generic image
    },
    alternates: {
      canonical: 'https://rents.ma/en/jobs',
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
        "name": "Home",
        "item": "https://rents.ma/en"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "jobs",
        "item": `https://rents.ma/en/jobs`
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
            {/* Page-Specific Structured Data */}
            <Script
              type="application/ld+json"
              id="jobs-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: 'Jobs in Morocco - Rents.ma',
                  url: 'https://rents.ma/en/jobs',
                  description:
                    'Explore a wide range of job opportunities in Morocco. Discover positions in various industries and connect with top employers.',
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




            {/* Render Jobs Content */}
            <JobsView listingData={listingData}/>
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <JobsView  listingData={null} />;
  }



}
