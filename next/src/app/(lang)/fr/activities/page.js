import Link from 'next/link';
import { unstable_noStore as noStore } from 'next/cache';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { SITE_URL, toJsonLd, fetchApi, inCityFr, listingPath, listingImageUrl, EMPTY_PAGE_ROBOTS } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';
import HomeHowItWorks from 'src/sections/home/landing/home-how-it-works';
import FaqAccordion from 'src/components/faq-accordion/faq-accordion';
import { experienceFaq, faqSchema } from 'src/utils/category-faq';

import ActivitiesView from 'src/sections/activities-list/activities-list-view';

// Cached page: built on the first visit, reused for everyone for 10 minutes, then rebuilt in
// the background. Public data only (no login cookie); logged-in users' favourites are loaded
// in the browser by the view.
export const revalidate = 600;

// ----------------------------------------------------------------------

const PAGE_URL = `${SITE_URL}/fr/activities`;
const TITLE = 'Que faire au Maroc : activités et expériences | RENTS.ma';
const DESCRIPTION =
  'Réservez des activités au Maroc avec des partenaires vérifiés : sandboarding, balades à cheval, montgolfière et autres sorties à Taghazout, Tamraght et Agadir.';
// Section's own cover (it shared the scooter photo for every section)
const SHARE_IMAGE = 'https://cdn.rents.ma/front/categoriescover/activities.jpg';

const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'fr_FR',
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: SHARE_IMAGE, alt: 'Activités au Maroc - RENTS.ma' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  alternates: {
    canonical: PAGE_URL,
    languages: {
      en: `${SITE_URL}/en/activities`,
      fr: PAGE_URL,
      'x-default': `${SITE_URL}/en/activities`,
    },
  },
};

// Empty section (e.g. no tours listed yet): stay out of Google, like the city pages do. Only when
// the API answered; on an API error the page keeps its normal metadata.
export async function generateMetadata() {
  const { ok, data } = await fetchApi('/activitie/search?page=1', undefined, 600);
  const total = data?.pagination?.total ?? data?.data?.length ?? 0;
  return ok && total === 0 ? { ...metadata, robots: EMPTY_PAGE_ROBOTS } : metadata;
}

async function getActivitiesData() {
  const { ok, data } = await fetchApi('/activitie/search?page=1', undefined, 600);
  if (!ok) {
    // Temporary API problem: don't cache a page without activities (it stayed empty for 10 minutes).
    // This visit is rendered fresh, and a cached page that already exists keeps being served,
    // as on the home page.
    noStore();
    return null;
  }
  return data;
}

export default async function ActivitiesPage() {
  const listingData = await getActivitiesData();
  const activities = (listingData?.data || [])
    .map((item) => item.attributes)
    .filter((item) => item?.url && item?.city);

  // City pages that really have activities.
  const cities = [...new Set(activities.map((activity) => activity.city.toLowerCase()))];

  const faqMin = Math.min(...activities.map((l) => Number(l.price)).filter((n) => n > 0));
  const faq = experienceFaq({ lang: 'fr', kind: 'activities', place: 'au Maroc', total: activities.length, minPrice: Number.isFinite(faqMin) ? faqMin : 0 });

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(faq.length > 0 ? [faqSchema(faq, PAGE_URL, 'fr')] : []),
      {
        '@type': 'CollectionPage',
        '@id': `${PAGE_URL}/#webpage`,
        url: PAGE_URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        breadcrumb: { '@id': `${PAGE_URL}/#breadcrumb` },
        ...(activities.length > 0 && { mainEntity: { '@id': `${PAGE_URL}/#activities` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: 'Activités', item: PAGE_URL },
        ],
      },
      ...(activities.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${PAGE_URL}/#activities`,
              name: 'Activités au Maroc',
              numberOfItems: activities.length,
              itemListElement: activities.map((activity, index) => {
                const image = listingImageUrl(activity.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}${listingPath({ ...activity, category: 'activities' }, 'fr')}`,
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
        id="activities-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      <ActivitiesView listingData={listingData} heroTitle="Que faire au Maroc : activités et expériences" />

      {/* Server-rendered heading, intro and links for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        {/* How booking works, before the details (same three steps as the home page) */}
        <Box sx={{ mb: { xs: 8, md: 10 } }}>
          <HomeHowItWorks start />
        </Box>

        <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
          À propos des activités au Maroc
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: cities.length ? 4 : 0 }}>
          {/* Only what is listed (it promised surf lessons and quad biking, which nobody offers yet) */}
          Sandboarding dans les dunes, balades à cheval sur la plage, vols en montgolfière et autres sorties,
          proposés par des partenaires locaux vérifiés. Comparez les prix en MAD et réservez en ligne, sans rien
          payer d’avance.
        </Typography>

        {cities.length > 0 && (
          <>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
              Activités par ville
            </Typography>
            <Box
              component="ul"
              sx={{
                m: 0,
                p: 0,
                listStyle: 'none',
                display: 'grid',
                gap: 1.5,
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                '& a': { color: 'text.primary', textDecoration: 'none', fontWeight: 600 },
                '& a:hover': { textDecoration: 'underline' },
              }}
            >
              {cities.map((city) => (
                <li key={city}>
                  <Link href={`/fr/activities/${city}`}>Activités {inCityFr(city)}</Link>
                </li>
              ))}
            </Box>
          </>
        )}
        {faq.length > 0 && (
          <Box sx={{ mt: 6, maxWidth: 820 }}>
            <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
              Questions sur les activités au Maroc
            </Typography>
            <FaqAccordion items={faq} />
          </Box>
        )}
      </Container>
    </MainLayout>
  );
}
