import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';

import JobPageView from 'src/sections/job-page/job-page-view';
import PropTypes from 'prop-types';

// --- Helper Functions and Constants ---
const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, '');
}

// --- Deduplicated Data Fetching Function ---
async function getJobData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/jobs/${url}`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const res = await fetch(listingEndpoint, {
      method: 'GET',
      headers,
      next: { revalidate: 3600 }, // Caches the data for 1 hour
    });

    if (!res.ok) {
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Failed to fetch job data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const jobData = await getJobData(url);
  const displayCity = city === 'morocco' ? 'Morocco' : city;

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `${type} Job in ${displayCity} - Apply on Rents.ma`;
  let listingDescription = `Find your next ${type} career opportunity in ${displayCity}. View job details, requirements, and apply directly on Rents.ma.`;

  if (jobData?.data?.attributes) {
    const attributes = jobData.data.attributes;
    listingTitle = attributes.title || listingTitle;
    const plainDescription = stripHtmlTags(attributes.description || '');
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;
    if (attributes.picture) {
      listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}`;
    }
  }

  return {
    title: `${listingTitle}`,
    description: listingDescription,
    keywords: `${type} job in ${displayCity}, ${displayCity} ${type} jobs, careers in ${displayCity}, apply for ${type} job`,
    openGraph: {
      type: 'article',
      locale: 'en_US',
      url: `https://rents.ma/en/jobs/${city}/${type}/${url}`,
      title: `${listingTitle}`,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: `${listingTitle}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${listingTitle}`,
      description: listingDescription,
      image: listingPicture,
    },
    alternates: {
      canonical: `https://rents.ma/en/jobs/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/jobs/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/jobs/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/jobs/${city}/${type}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function JobPage({ params }) {
  const { city, type, url } = params;
  const jobData = await getJobData(url);

  if (!jobData || !jobData.data) {
    notFound();
  }

  const attributes = jobData.data.attributes;
  const displayCity = city === 'morocco' ? 'Morocco' : city;

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.title || `${type} Job Opportunity`;
  const listingDescription = stripHtmlTags(attributes.description) || `Discover this career opportunity.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const seoH2 = `Apply for the ${type} Position in ${displayCity}`;

  const validThrough = attributes.enddate || new Date(new Date().setDate(new Date().getDate() + 30)).toISOString();
  const salaryValue = attributes.specifications?.salary || attributes.price;
  const baseSalary = salaryValue
    ? {
        "@type": "MonetaryAmount",
        "currency": attributes.currency || "MAD",
        "value": { "@type": "QuantitativeValue", "value": salaryValue, "unitText": "MONTH" },
      }
    : undefined;

  const jobPostingSchema = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "title": listingTitle,
    "description": listingDescription,
    "image": listingPicture,
    "employmentType": attributes.specifications?.employment_type || "Full-time",
    "datePosted": attributes.created_at || new Date().toISOString(),
    "validThrough": validThrough,
    "hiringOrganization": {
      "@type": "Organization",
      "name": attributes.seller?.name || "A Reputable Company",
      "sameAs": "https://rents.ma",
    },
    "jobLocation": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": attributes.address || "",
        "addressLocality": attributes.city || city,
        "addressRegion": attributes.city || "",
        "postalCode": attributes.zip || "",
        "addressCountry": "MA",
      },
    },
    ...(baseSalary && { "baseSalary": baseSalary }),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://rents.ma/en" },
      { "@type": "ListItem", "position": 2, "name": "Jobs", "item": `https://rents.ma/en/jobs` },
      { "@type": "ListItem", "position": 3, "name": displayCity, "item": `https://rents.ma/en/jobs/${city}` },
      { "@type": "ListItem", "position": 4, "name": type, "item": `https://rents.ma/en/jobs/${city}/${type}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/en/jobs/${city}/${type}/${url}` },
    ],
  };
  // --- End of SEO & Schema Variable Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* JSON-LD Schemas */}
      <Script id="job-posting-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Visually Hidden Semantic HTML for SEO */}
      <article style={visuallyHidden}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{listingDescription}</p>
      </article>

      <JobPageView params={params} jobData={jobData} />
    </MainLayout>
  );
}

JobPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
