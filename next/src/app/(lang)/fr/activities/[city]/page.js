import Link from 'next/link';
import PropTypes from 'prop-types';
import { notFound } from 'next/navigation';

import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import {
  SITE_URL,
  toJsonLd,
  inCityFr,
  isKnownCity,
  listingPath,
  formatLabelFr,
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
  const { ok, data } = await getActivitiesData(city);
  const total = getTotal(data);

  const title = `Que faire ${inCityFr(city)} : activités et expériences | RENTS.ma`;
  const description = `Réservez des activités ${inCityFr(city)} avec des partenaires locaux vérifiés : sorties, balades et expériences sur place. Prix en MAD, rien à payer en ligne.`;
  const pageUrl = `${SITE_URL}/fr/activities/${city}`;
  const enUrl = `${SITE_URL}/en/activities/${city}`;

  return {
    title,
    description,
    // Empty pages stay out of Google (only when the API answered, not on API errors).
    ...(ok && total === 0 && { robots: EMPTY_PAGE_ROBOTS }),
    openGraph: {
      type: 'website',
      siteName: 'RENTS.ma',
      locale: 'fr_FR',
      url: pageUrl,
      title,
      description,
      images: [{ url: SHARE_IMAGE, alt: `Activités ${inCityFr(city)} - RENTS.ma` }],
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
        en: enUrl,
        fr: pageUrl,
        'x-default': enUrl,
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

  const cityName = formatLabelFr(city);
  const pageUrl = `${SITE_URL}/fr/activities/${city}`;
  const activities = (data?.data || []).map((item) => item.attributes).filter((item) => item?.url);

  const faqMin = Math.min(...activities.map((l) => Number(l.price)).filter((n) => n > 0));
  const faq = experienceFaq({ lang: 'fr', kind: 'activities', place: inCityFr(city), total: activities.length, minPrice: Number.isFinite(faqMin) ? faqMin : 0 });

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(faq.length > 0 ? [faqSchema(faq, pageUrl, 'fr')] : []),
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}/#webpage`,
        url: pageUrl,
        name: `Que faire ${inCityFr(city)} | RENTS.ma`,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        ...(activities.length > 0 && { mainEntity: { '@id': `${pageUrl}/#activities` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: 'Activités', item: `${SITE_URL}/fr/activities` },
          { '@type': 'ListItem', position: 3, name: cityName, item: pageUrl },
        ],
      },
      ...(activities.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${pageUrl}/#activities`,
              name: `Activités ${inCityFr(city)}`,
              numberOfItems: activities.length,
              itemListElement: activities.map((activity, index) => {
                const image = listingImageUrl(activity.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}${listingPath({ category: 'activities', city: activity.city || city, url: activity.url }, 'fr')}`,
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

      <ActivitiesListViewCity listingData={data} params={params} heroTitle={`Que faire ${inCityFr(city)} : activités et expériences`} />

      {/* Server-rendered heading and intro for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        {/* How booking works, before the details (same three steps as the home page) */}
        <Box sx={{ mb: { xs: 8, md: 10 } }}>
          <HomeHowItWorks start />
        </Box>

        <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
          À propos des activités {inCityFr(city)}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: 2 }}>
          {total > 0
            ? `${total} activité${total === 1 ? '' : 's'} disponible${total === 1 ? '' : 's'} ${inCityFr(city)} auprès de partenaires locaux vérifiés. Comparez les prix en MAD et réservez en ligne sur RENTS.ma.`
            : `Aucune activité n'est encore disponible ${inCityFr(city)}.`}
        </Typography>
        <Typography
          variant="body2"
          sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', '& a': { color: 'text.primary', fontWeight: 600 } }}
        >
          <Link href="/fr/activities">Toutes les activités au Maroc</Link>
          {isKnownCity(city) && <Link href={`/fr/${city}`}>Locations {inCityFr(city)}</Link>}
        </Typography>
        {faq.length > 0 && (
          <Box sx={{ mt: 6, maxWidth: 820 }}>
            <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
              Questions sur les activités {inCityFr(city)}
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
