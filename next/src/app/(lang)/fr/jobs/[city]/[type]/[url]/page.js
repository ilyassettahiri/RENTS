import MainLayout from 'src/layouts/main';


import { notFound } from 'next/navigation';


import axios from 'axios';
import { cookies } from 'next/headers';

import JobPageView from 'src/sections/job-page/job-page-view';
import PropTypes from 'prop-types';
import Script from 'next/script';

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}



async function getListingData(url) {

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
      // Returning null will trigger notFound() in the calling functions
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Failed to fetch listing data:', error);
    return null;
  }
}


export async function generateMetadata({ params }) {
  const { city, type } = params;

  const displayCity = city === 'morocco' ? 'tout le maroc' : city;

    const listingData = await getListingData(url);


  let listingPicture = '/android-chrome-512x512.png'; // Default image
  let listingTitle = `${type} Job in ${displayCity} - Apply on Rents.ma`; // Default title
  let listingDescription = `Discover this ${type} job opportunity in ${displayCity} on Rents.ma. View all job details, requirements, and connect with the hiring company to take the next step in your career.`;





    listingTitle = listingData?.data?.attributes?.title || listingTitle;
    const rawDescription = listingData?.data?.attributes?.description || '';
    const plainDescription = stripHtmlTags(rawDescription); // Remove HTML tags
    listingDescription = plainDescription.substring(0, 120).trim() || listingDescription; // First 300 characters


    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${listingData?.data?.attributes?.picture || '/android-chrome-512x512.png'}`;



  return {

    title: `${listingTitle}`,
    description: `Offre d'emploi de ${type} à ${displayCity}, ${listingDescription}`,

    keywords: `Emploi ${type} à ${displayCity}, Opportunité d'emploi ${type} ${displayCity}, Carrières ${type} ${displayCity}, Détails d'emploi ${type} à ${displayCity}`,
    openGraph: {
      type: 'article',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/jobs/${city}/${type}/${params.url}`,

      title: `${listingTitle}`,
      description: `Offre d'emploi de ${type} à ${displayCity}, ${listingDescription}`,

      images: [
        {
          url: listingPicture, // Remplacez par une image spécifique ou générique
          width: 1200,
          height: 630,
          alt: `Emploi ${type} à ${displayCity} - Postulez sur Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle}`,
      description: `Offre d'emploi de ${type} à ${displayCity}, ${listingDescription}`,

      image: listingPicture, // Remplacez par une image spécifique ou générique
    },
    alternates: {
      canonical: `https://rents.ma/fr/jobs/${city}/${type}/${params.url}`,
      languages: {
        en: `https://rents.ma/en/jobs/${city}/${type}/${params.url}`,
        ar: `https://rents.ma/ar/jobs/${city}/${type}/${params.url}`,
        fr: `https://rents.ma/fr/jobs/${city}/${type}/${params.url}`,
      },
    },
  };
}






export default async function JobPage({ params }) {

  const { city, type, url } = params;
  const displayCity = city === 'morocco' ? 'tout le maroc' : city;



  const jobData = await getListingData(category, url);

    if (!jobData || !jobData.data) {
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
    const seoDescription = `Vous recherchez les meilleures opportunités d'emploi à ${displayCity} ?
    Explorez les offres d'emploi en tant que ${type} telles que "${listingTitle}" uniquement sur Rents.ma,
    la plateforme leader des offres d'emploi fiables au Maroc. Découvrez des carrières passionnantes,
    comparez les salaires et postulez directement auprès d'employeurs de confiance. Que vous recherchiez
    un poste à temps plein, à temps partiel ou en freelance, Rents.ma vous connecte avec des entreprises
    vérifiées à ${displayCity}. Contactez l'employeur directement ou utilisez la fonctionnalité de chat sécurisé
    pour plus d'informations et postulez facilement.`;

    const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';


    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "accueil",
          "item": "https://rents.ma/fr"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "jobs",
          "item": `https://rents.ma/fr/jobs`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": displayCity,
          "item": `https://rents.ma/fr/jobs/${city}`
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": type,
          "item": `https://rents.ma/fr/jobs/${city}/${type}`
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/fr/jobs/${city}/${type}/${url}`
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

              "url": `https://rents.ma/fr/jobs/${city}/${url}`,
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




}

JobPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
