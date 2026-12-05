import Link from 'next/link';
import PropTypes from 'prop-types';
import { notFound } from 'next/navigation';

import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import {
  SITE_URL,
  toJsonLd,
  formatLabel,
  isKnownCity,
  listingPath,
  fetchApiOrThrow,
  listingImageUrl,
  EMPTY_PAGE_ROBOTS,
} from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';
import HomeHowItWorks from 'src/sections/home/landing/home-how-it-works';
import FaqAccordion from 'src/components/faq-accordion/faq-accordion';
import { experienceFaq, faqSchema } from 'src/utils/category-faq';

import ActivitiesListViewCity from 'src/sections/activities-list/activities-list-view-city';

// Cached page: built on the first visit, reused for everyone for 10 minutes, then rebuilt in
// the background. Public data only (no login cookie); logged-in users' favourites are loaded
// in the browser by the view.
export const revalidate = 600;

// No pages are built in advance: each city/category page is built on its first visit and then
// cached like above. Without this function Next.js 14 renders these pages fresh every time.
export async function generateStaticParams() {
  return [];
}

// ----------------------------------------------------------------------

// Section's own cover (it shared the scooter photo for every section)
const SHARE_IMAGE = 'https://cdn.rents.ma/front/categoriescover/activities.jpg';

async function getActivitiesData(city) {
  return fetchApiOrThrow(`/searchactivitie/${city}?page=1`, undefined, 600);
}

function getTotal(data) {
  return data?.pagination?.total ?? data?.data?.length ?? 0;
}

export async function generateMetadata({ params }) {
  const { city } = params;
  const cityName = formatLabel(city);
  const { ok, data } = await getActivitiesData(city);
  const total = getTotal(data);

  const title = `Things to Do in ${cityName}: Activities & Experiences | RENTS.ma`;
  const description = `Book activities in ${cityName}, Morocco with verified local partners: outings, rides and local experiences. Prices in MAD, nothing to pay online.`;
  const pageUrl = `${SITE_URL}/en/activities/${city}`;

  return {
    title,
    description,
    // Empty pages stay out of Google (only when the API answered, not on API errors).
    ...(ok && total === 0 && { robots: EMPTY_PAGE_ROBOTS }),
    openGraph: {
      type: 'website',
      siteName: 'RENTS.ma',
      locale: 'en_US',
      url: pageUrl,
      title,
      description,
      images: [{ url: SHARE_IMAGE, alt: `Activities in ${cityName} - RENTS.ma` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [SHARE_IMAGE],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        en: pageUrl,
        fr: `${SITE_URL}/fr/activities/${city}`,
        'x-default': pageUrl,
      },
    },
  };
}

export default async function ActivitiesPageCity({ params }) {
  const { city } = params;
  const { ok, data } = await getActivitiesData(city);
  const total = getTotal(data);

  // Made-up city slugs get a 404 instead of an empty indexable page.
  if (!isKnownCity(city) && (!ok || total === 0)) {
    notFound();
  }

  const cityName = formatLabel(city);
  const pageUrl = `${SITE_URL}/en/activities/${city}`;
  const activities = (data?.data || []).map((item) => item.attributes).filter((item) => item?.url);

  const faqMin = Math.min(...activities.map((l) => Number(l.price)).filter((n) => n > 0));
  const faq = experienceFaq({ lang: 'en', kind: 'activities', place: cityName, total: activities.length, minPrice: Number.isFinite(faqMin) ? faqMin : 0 });

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(faq.length > 0 ? [faqSchema(faq, pageUrl, 'en')] : []),
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}/#webpage`,
        url: pageUrl,
        name: `Things to Do in ${cityName} | RENTS.ma`,
        inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE_URL}/en/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        ...(activities.length > 0 && { mainEntity: { '@id': `${pageUrl}/#activities` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
          { '@type': 'ListItem', position: 2, name: 'Activities', item: `${SITE_URL}/en/activities` },
          { '@type': 'ListItem', position: 3, name: cityName, item: pageUrl },
        ],
      },
      ...(activities.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${pageUrl}/#activities`,
              name: `Activities in ${cityName}`,
              numberOfItems: activities.length,
              itemListElement: activities.map((activity, index) => {
                const image = listingImageUrl(activity.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}${listingPath({ category: 'activities', city: activity.city || city, url: activity.url })}`,
                  name: activity.title,
                  ...(image && { image }),
                };
              }),
            },
          ]
        : []),
    ],
  };

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="activities-city-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      <ActivitiesListViewCity listingData={data} params={params} heroTitle={`Things to Do in ${cityName}: Activities & Experiences`} />

      {/* Server-rendered heading and intro for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        {/* How booking works, before the details (same three steps as the home page) */}
        <Box sx={{ mb: { xs: 8, md: 10 } }}>
          <HomeHowItWorks start />
        </Box>

        <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
          About activities in {cityName}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: 2 }}>
          {total > 0
            ? `${total} activit${total === 1 ? 'y' : 'ies'} available in ${cityName} from verified local partners. Compare prices in MAD and book online on RENTS.ma.`
            : `There are no activities listed in ${cityName} yet.`}
        </Typography>
        <Typography
          variant="body2"
          sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', '& a': { color: 'text.primary', fontWeight: 600 } }}
        >
          <Link href="/en/activities">All activities in Morocco</Link>
          {isKnownCity(city) && <Link href={`/en/${city}`}>Rentals in {cityName}</Link>}
        </Typography>
        {faq.length > 0 && (
          <Box sx={{ mt: 6, maxWidth: 820 }}>
            <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
              Questions about activities in {cityName}
            </Typography>
            <FaqAccordion items={faq} />
          </Box>
        )}
      </Container>
    </MainLayout>
  );
}

ActivitiesPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
