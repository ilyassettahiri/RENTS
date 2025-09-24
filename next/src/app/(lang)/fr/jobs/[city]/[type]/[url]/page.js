import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import JobPageView from 'src/sections/job-page/job-page-view';
import PropTypes from 'prop-types';
import Script from 'next/script';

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
      next: { revalidate: 3600 }, // Caches data for 1 hour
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
  const displayCity = city === 'morocco' ? 'tout le Maroc' : city;

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `Emploi ${type} à ${displayCity} - Postulez sur Rents.ma`;
  let listingDescription = `Trouvez votre prochaine opportunité de carrière en tant que ${type} à ${displayCity}. Consultez les détails du poste, les exigences et postulez directement sur Rents.ma.`;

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
    keywords: `Emploi ${type} à ${displayCity}, Opportunité d'emploi ${type} à ${displayCity}, Carrières ${type} à ${displayCity}`,
    openGraph: {
      type: 'article',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/jobs/${city}/${type}/${url}`,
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
      canonical: `https://rents.ma/fr/jobs/${city}/${type}/${url}`,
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
  const displayCity = city === 'morocco' ? 'tout le Maroc' : city;

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.title || `Opportunité d'emploi ${type}`;
  const listingDescription = stripHtmlTags(attributes.description) || `Découvrez cette opportunité de carrière.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const seoH2 = `Postulez pour le poste de ${type} à ${displayCity}`;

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
      "name": attributes.seller?.name || "Une entreprise réputée",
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
      { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://rents.ma/fr" },
      { "@type": "ListItem", "position": 2, "name": "Emplois", "item": `https://rents.ma/fr/jobs` },
      { "@type": "ListItem", "position": 3, "name": displayCity, "item": `https://rents.ma/fr/jobs/${city}` },
      { "@type": "ListItem", "position": 4, "name": type, "item": `https://rents.ma/fr/jobs/${city}/${type}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/fr/jobs/${city}/${type}/${url}` },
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
