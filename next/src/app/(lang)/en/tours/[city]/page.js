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

import ToursListViewCity from 'src/sections/tours-list/tours-list-view-city';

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
const SHARE_IMAGE = 'https://cdn.rents.ma/front/categoriescover/tours.jpg';

async function getCityToursData(city) {
  return fetchApiOrThrow(`/searchtour/${city}?page=1`, undefined, 600);
}

function getTotal(data) {
  return data?.pagination?.total ?? data?.data?.length ?? 0;
}

export async function generateMetadata({ params }) {
  const { city } = params;
  const cityName = formatLabel(city);
  const { ok, data } = await getCityToursData(city);
  const total = getTotal(data);

  const title = `Tours & Day Trips from ${cityName} | RENTS.ma`;
  const description = `Book guided tours and day trips from ${cityName}, Morocco with verified local partners. Compare itineraries and prices in MAD on RENTS.ma.`;
  const pageUrl = `${SITE_URL}/en/tours/${city}`;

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
      images: [{ url: SHARE_IMAGE, alt: `Tours from ${cityName} - RENTS.ma` }],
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
        fr: `${SITE_URL}/fr/tours/${city}`,
        'x-default': pageUrl,
      },
    },
  };
}

export default async function ToursPageCity({ params }) {
  const { city } = params;
  const { ok, data } = await getCityToursData(city);
  const total = getTotal(data);

  // Made-up city slugs get a 404 instead of an empty indexable page.
  if (!isKnownCity(city) && (!ok || total === 0)) {
    notFound();
  }

  const cityName = formatLabel(city);
  const pageUrl = `${SITE_URL}/en/tours/${city}`;
  const tours = (data?.data || []).map((item) => item.attributes).filter((item) => item?.url);

  const faqMin = Math.min(...tours.map((l) => Number(l.price)).filter((n) => n > 0));
  const faq = experienceFaq({ lang: 'en', kind: 'tours', place: cityName, total: tours.length, minPrice: Number.isFinite(faqMin) ? faqMin : 0 });

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(faq.length > 0 ? [faqSchema(faq, pageUrl, 'en')] : []),
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}/#webpage`,
        url: pageUrl,
        name: `Tours & Day Trips from ${cityName} | RENTS.ma`,
        inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE_URL}/en/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        ...(tours.length > 0 && { mainEntity: { '@id': `${pageUrl}/#tours` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
          { '@type': 'ListItem', position: 2, name: 'Tours', item: `${SITE_URL}/en/tours` },
          { '@type': 'ListItem', position: 3, name: cityName, item: pageUrl },
        ],
      },
      ...(tours.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${pageUrl}/#tours`,
              name: `Tours from ${cityName}`,
              numberOfItems: tours.length,
              itemListElement: tours.map((tour, index) => {
                const image = listingImageUrl(tour.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}${listingPath({ category: 'tours', city: tour.city || city, url: tour.url })}`,
                  name: tour.title,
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
        id="tours-city-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      <ToursListViewCity listingData={data} params={params} heroTitle={`Tours & Day Trips from ${cityName}`} />

      {/* Server-rendered heading and intro for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        {/* How booking works, before the details (same three steps as the home page) */}
        <Box sx={{ mb: { xs: 8, md: 10 } }}>
          <HomeHowItWorks start />
        </Box>

        <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
          About tours from {cityName}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: 2 }}>
          {total > 0
            ? `${total} tour${total === 1 ? '' : 's'} available from ${cityName} with verified local partners. Compare itineraries and prices in MAD and book online on RENTS.ma.`
            : `There are no tours listed from ${cityName} yet.`}
        </Typography>
        <Typography
          variant="body2"
          sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', '& a': { color: 'text.primary', fontWeight: 600 } }}
        >
          <Link href="/en/tours">All tours in Morocco</Link>
          {isKnownCity(city) && <Link href={`/en/${city}`}>Rentals in {cityName}</Link>}
        </Typography>
        {faq.length > 0 && (
          <Box sx={{ mt: 6, maxWidth: 820 }}>
            <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
              Questions about tours in {cityName}
            </Typography>
            <FaqAccordion items={faq} />
          </Box>
        )}
      </Container>
    </MainLayout>
  );
}

ToursPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
