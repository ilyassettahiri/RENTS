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

export async function generateMetadata({ params }) {
  const { city, type } = params;
  const displayCity = city === 'morocco' ? 'morocco' : city;


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/jobs/${params.url}`;

  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image
  let listingTitle = `${type} Job in ${displayCity} - Apply on Rents.ma`; // Default title
  let listingDescription = `Discover this ${type} job opportunity in ${displayCity} on Rents.ma. View all job details, requirements, and connect with the hiring company to take the next step in your career.`;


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
    description: `${type} Job in ${displayCity}, ${listingDescription}`,


    keywords: `${type} job in ${displayCity}, ${displayCity} ${type} job opportunity, ${type} careers in ${displayCity}, ${type} job details ${displayCity}`,
    openGraph: {
      type: 'article',
      locale: 'en_US',
      url: `https://rents.ma/en/jobs/${city}/${type}/${params.url}`,

      title: `${listingTitle} | ${type} Job in ${displayCity}`,
      description: `${type} Job in ${displayCity}, ${listingDescription}`,

      images: [
        {
          url: listingPicture, // Replace with a job-specific or generic image
          width: 1200,
          height: 630,
          alt: `${type} Job in ${displayCity} - Apply on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | ${type} Job in ${displayCity}`,
      description: `${type} Job in ${displayCity}, ${listingDescription}`,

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
  const displayCity = city === 'morocco' ? 'morocco' : city;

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

    const seoDescription = `Looking for the best job opportunities in ${displayCity}?
    Explore top ${type} job listings like "${listingTitle}" exclusively on Rents.ma,
    the leading platform for reliable job postings in Morocco. Discover exciting career
    options, compare salaries, and apply directly to trusted employers. Whether you're
    seeking full-time positions, part-time roles, or freelance gigs, Rents.ma connects you
    with verified companies hiring in ${displayCity}. Contact the employer directly or use the secure
    chat feature for more details and to apply with ease.`;

    const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';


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
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/en/jobs/${city}/${type}/${url}`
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
              "title": attributes.title || `${type} Job in ${displayCity}`,
              "description": stripHtmlTags(attributes.description || `Discover this ${type} job opportunity in ${displayCity}.`),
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

              "url": `https://rents.ma/en/jobs/${city}/${url}`,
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
