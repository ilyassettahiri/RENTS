import MainLayout from 'src/layouts/main';


import JobsListViewCity from 'src/sections/jobs-list/jobs-list-view-city';


import axios from 'axios';

import { cookies } from 'next/headers';


import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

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
      zip,
      picture,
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
        "url": `https://rents.ma/en/jobs/${city}/${url}`,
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



export async function generateMetadata({ params }) {
  const { city } = params;
  const displayCity = city === 'morocco' ? 'morocco' : city;

  return {
    title: `Jobs in ${displayCity} - Find Employment Opportunities on Rents.ma`,
    description: `Explore the latest job opportunities in ${displayCity} on Rents.ma. Discover positions across various industries and connect with top employers in ${displayCity}. Start your job search today!`,
    keywords: `Jobs in ${displayCity}, Employment opportunities in ${displayCity}, Careers in ${displayCity}, ${displayCity} job listings`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/jobs/${city}`,
      title: `Jobs in ${displayCity} - Find Employment Opportunities on Rents.ma`,
      description: `Discover top job opportunities in ${displayCity}. Explore various industries and connect with trusted employers on Rents.ma.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a jobs-specific or generic image
          width: 1200,
          height: 630,
          alt: `Jobs in ${displayCity} - Find Employment Opportunities on Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Jobs in ${displayCity} - Find Employment Opportunities on Rents.ma`,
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
  const displayCity = city === 'morocco' ? 'morocco' : city;

  const seoTitle = `Explore Job Opportunities in ${displayCity} - Find Your Next Career on Rents.ma`;

  const seoDescription = `Looking for the best job opportunities in ${displayCity}?
  Discover a wide range of employment options on Rents.ma, including full-time, part-time, and freelance positions across various industries.
  Explore career opportunities in technology, hospitality, education, and more while connecting with top employers and trusted recruiters.
  Easily search job listings, compare positions, and apply directly through Rents.ma for a secure and seamless job search experience.`;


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

    const jobItemListStructuredData = generateJobItemListStructuredData(listingData, city);


        return (
          <MainLayout headerOnDark headerColor="white">
            {/* Page-Specific Structured Data */}
            <Script
              type="application/ld+json"
              id="jobs-city-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: `Jobs in ${displayCity} - Rents.ma`,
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

              {/* Job Carousel Structured Data */}
              <Script
                type="application/ld+json"
                id="jobs-itemlist-structured-data"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify(jobItemListStructuredData),
                }}
              />


            {/* Render City-Specific Jobs Content */}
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

