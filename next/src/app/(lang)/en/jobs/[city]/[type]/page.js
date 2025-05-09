
import MainLayout from 'src/layouts/main';

import JobsListViewType from 'src/sections/jobs-list/jobs-list-view-type';

import axios from 'axios';

import { cookies } from 'next/headers';


import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;
  const displayCity = city === 'morocco' ? 'morocco' : city;

  return {
    title: `${type} Jobs in ${displayCity} - Opportunities on Rents.ma`,
    description: `Find top ${type} job openings in ${displayCity} on Rents.ma. Browse positions tailored to your skills and connect with reputable employers in ${displayCity} to advance your career.`,
    keywords: `${type} jobs in ${displayCity}, ${displayCity} ${type} job listings, Careers in ${type} ${displayCity}, ${type} employment opportunities in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/jobs/${city}/${type}`,
      title: `${type} Jobs in ${displayCity} - Opportunities on Rents.ma`,
      description: `Explore the latest ${type} job opportunities in ${displayCity} on Rents.ma. Find positions tailored to your skills and connect with top employers.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a jobs-specific or generic image
          width: 1200,
          height: 630,
          alt: `${type} Jobs in ${displayCity} - Opportunities on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${type} Jobs in ${displayCity} - Opportunities on Rents.ma`,
      description: `Find the best ${type} job opportunities in ${displayCity}. Discover positions suited to your expertise and connect with trusted employers.`,
      image: '/favicon/android-chrome-512x512.png', // Replace with a jobs-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/jobs/${city}/${type}`,
      languages: {
        en: `https://rents.ma/en/jobs/${city}/${type}`,
        ar: `https://rents.ma/ar/jobs/${city}/${type}`,
        fr: `https://rents.ma/fr/jobs/${city}/${type}`,
      },
    },
  };
}

export default async function JobsPageType  ({ params }) {
  const { city, type } = params;

  const displayCity = city === 'morocco' ? 'morocco' : city;

  const seoTitle = `Find the Best ${type} Jobs in ${displayCity} - Advance Your Career with Rents.ma`;

  const seoDescription = `Looking for top ${type} job opportunities in ${displayCity}?
  Explore the latest career openings tailored to your skills on Rents.ma, the leading job marketplace in Morocco.
  Connect with reputable employers and discover full-time, part-time, and freelance ${type} positions in ${displayCity}.
  Whether you're seeking career advancement or a fresh start, Rents.ma provides a seamless platform to find trusted job listings.
  Apply directly or contact employers via secure chat for more details.`;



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
      {
        "@type": "ListItem",
        "position": 4,
        "name": type,
        "item": `https://rents.ma/en/jobs/${city}/${type}`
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
          {/* Page-Specific Structured Data */}
          <Script
            type="application/ld+json"
            id="jobs-type-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: `${type} Jobs in ${displayCity} - Rents.ma`,
                url: `https://rents.ma/en/jobs/${city}/${type}`,
                description: `Discover top ${type} job openings in ${displayCity}. Find positions tailored to your skills and connect with trusted employers.`,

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




          {/* Render Type-Specific Jobs Content */}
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

