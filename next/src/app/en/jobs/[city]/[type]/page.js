import JobsListViewType from 'src/sections/jobs-list/jobs-list-view-type';
import PropTypes from 'prop-types';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { city, type } = params;

  return {
    title: `${type} Jobs in ${city} - Opportunities on RENTS.ma`,
    description: `Find top ${type} job openings in ${city} on RENTS.ma. Browse positions tailored to your skills and connect with reputable employers in ${city} to advance your career.`,
    keywords: `${type} jobs in ${city}, ${city} ${type} job listings, Careers in ${type} ${city}, ${type} employment opportunities in ${city}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/jobs/${city}/${type}`,
      title: `${type} Jobs in ${city} - Opportunities on RENTS.ma`,
      description: `Explore the latest ${type} job opportunities in ${city} on RENTS.ma. Find positions tailored to your skills and connect with top employers.`,
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with a jobs-specific or generic image
          width: 1200,
          height: 630,
          alt: `${type} Jobs in ${city} - Opportunities on RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${type} Jobs in ${city} - Opportunities on RENTS.ma`,
      description: `Find the best ${type} job opportunities in ${city}. Discover positions suited to your expertise and connect with trusted employers.`,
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

const JobsPageType = ({ params }) => {
  const { city, type } = params;


  const seoTitle = `Find the Best ${type} Jobs in ${city} - Advance Your Career with RENTS.ma`;

  const seoDescription = `Looking for top ${type} job opportunities in ${city}?
  Explore the latest career openings tailored to your skills on RENTS.ma, the leading job marketplace in Morocco.
  Connect with reputable employers and discover full-time, part-time, and freelance ${type} positions in ${city}.
  Whether you're seeking career advancement or a fresh start, RENTS.ma provides a seamless platform to find trusted job listings.
  Apply directly or contact employers via secure chat for more details.`;



  return (
    <>
      {/* Page-Specific Structured Data */}
      <Script
        type="application/ld+json"
        id="jobs-type-structured-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `${type} Jobs in ${city} - RENTS.ma`,
            url: `https://rents.ma/en/jobs/${city}/${type}`,
            description: `Discover top ${type} job openings in ${city}. Find positions tailored to your skills and connect with trusted employers.`,

          }),
        }}
      />
      {/* Render Type-Specific Jobs Content */}
      <JobsListViewType params={params} seoDescription={seoDescription}  seoTitle={seoTitle}/>
    </>
  );
};

JobsPageType.propTypes = {
  params: PropTypes.shape({

    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
};

export default JobsPageType;
