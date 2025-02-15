import JobsListViewCity from 'src/sections/jobs-list/jobs-list-view-city';


import axios from 'axios';

import { cookies } from 'next/headers';


import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;

  return {
    title: `Jobs in ${displayCity} - Find Employment Opportunities on RENTS.ma`,
    description: `Explore the latest job opportunities in ${displayCity} on RENTS.ma. Discover positions across various industries and connect with top employers in ${displayCity}. Start your job search today!`,
    keywords: `Jobs in ${displayCity}, Employment opportunities in ${displayCity}, Careers in ${displayCity}, ${displayCity} job listings`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/jobs/${city}`,
      title: `Jobs in ${displayCity} - Find Employment Opportunities on RENTS.ma`,
      description: `Discover top job opportunities in ${displayCity}. Explore various industries and connect with trusted employers on RENTS.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a jobs-specific or generic image
          width: 1200,
          height: 630,
          alt: `Jobs in ${displayCity} - Find Employment Opportunities on RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Jobs in ${displayCity} - Find Employment Opportunities on RENTS.ma`,
      description: `Explore job opportunities in ${displayCity}. Discover positions across various industries and connect with top employers.`,
      image: '/favicon/android-chrome-512x512.png', // Replace with a jobs-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/jobs/${city}`,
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
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;

  const seoTitle = `Explore Job Opportunities in ${displayCity} - Find Your Next Career on RENTS.ma`;

  const seoDescription = `Looking for the best job opportunities in ${displayCity}?
  Discover a wide range of employment options on RENTS.ma, including full-time, part-time, and freelance positions across various industries.
  Explore career opportunities in technology, hospitality, education, and more while connecting with top employers and trusted recruiters.
  Easily search job listings, compare positions, and apply directly through RENTS.ma for a secure and seamless job search experience.`;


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
      {
        "@type": "ListItem",
        "position": 3,
        "name": displayCity,
        "item": `https://rents.ma/en/jobs/${city}`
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



        return (
          <>
            {/* Page-Specific Structured Data */}
            <Script
              type="application/ld+json"
              id="jobs-city-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: `Jobs in ${displayCity} - RENTS.ma`,
                  url: `https://rents.ma/en/jobs/${city}`,
                  description: `Find job opportunities in ${displayCity} across various industries. Connect with top employers and discover your next career step.`,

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




            {/* Render City-Specific Jobs Content */}
            <JobsListViewCity listingData={listingData} params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
          </>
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

