
import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import JobPageView from 'src/sections/job-page/job-page-view';
import PropTypes from 'prop-types';

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}

export async function generateMetadata({ params }) {
  const { city, type } = params;
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/jobs/${params.url}`;

  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image
  let listingTitle = `${type} Job in ${displayCity} - Apply on RENTS.ma`; // Default title
  let listingDescription = `Discover this ${type} job opportunity in ${displayCity} on RENTS.ma. View all job details, requirements, and connect with the hiring company to take the next step in your career.`;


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
    listingDescription = plainDescription.substring(0, 140).trim() || listingDescription; // First 300 characters


    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${listingData?.data?.attributes?.picture || '/favicon/android-chrome-512x512.png'}`;
  } catch (error) {
    console.error('Error fetching listing data for metadata:', error);
  }

  return {

    title: `${listingTitle} | ${type} Job in ${displayCity}`,
    description: `${type} Job in ${displayCity}, listingDescription`,


    keywords: `${type} job in ${displayCity}, ${displayCity} ${type} job opportunity, ${type} careers in ${displayCity}, ${type} job details ${displayCity}`,
    openGraph: {
      type: 'article',
      locale: 'en_US',
      url: `https://rents.ma/en/jobs/${city}/${type}/${params.url}`,

      title: `${listingTitle} | ${type} Job in ${displayCity}`,
      description: `${type} Job in ${displayCity}, listingDescription`,

      images: [
        {
          url: listingPicture, // Replace with a job-specific or generic image
          width: 1200,
          height: 630,
          alt: `${type} Job in ${displayCity} - Apply on RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | ${type} Job in ${displayCity}`,
      description: `${type} Job in ${displayCity}, listingDescription`,

      image: listingPicture, // Replace with a job-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/jobs/${city}/${type}/${params.url}`,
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
  const displayCity = city === 'all-cities' ? 'All Morocco' : city;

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

    const listingTitle = jobData?.data?.attributes?.title;

    const seoDescription = `Looking for the best job opportunities in ${displayCity}?
    Explore top ${type} job listings like "${listingTitle}" exclusively on RENTS.ma,
    the leading platform for reliable job postings in Morocco. Discover exciting career
    options, compare salaries, and apply directly to trusted employers. Whether you're
    seeking full-time positions, part-time roles, or freelance gigs, RENTS.ma connects you
    with verified companies hiring in ${displayCity}. Contact the employer directly or use the secure
    chat feature for more details and to apply with ease.`;

    return (
      <>
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="job-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "JobPosting",
              title: `${type} Job in ${displayCity}`,
              description: jobData.description || `Discover this ${type} job opportunity in ${displayCity}.`,
              employmentType: jobData.employmentType || 'Full-time',
              datePosted: jobData.datePosted || new Date().toISOString(),
              validThrough: jobData.validThrough || null,
              hiringOrganization: {
                "@type": "Organization",
                name: jobData.companyName || 'Unknown Company',
                sameAs: jobData.companyWebsite || null,
              },
              jobLocation: {
                "@type": "Place",
                address: {
                  "@type": "PostalAddress",
                  addressLocality: city,
                  addressCountry: 'Morocco',
                },
              },
              baseSalary: jobData.salary || 'Not specified',
            }),
          }}
        />
        <JobPageView params={params} jobData={jobData} seoDescription={seoDescription}/>
      </>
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
