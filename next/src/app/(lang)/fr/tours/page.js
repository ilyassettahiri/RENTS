import Link from 'next/link';
import { unstable_noStore as noStore } from 'next/cache';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { SITE_URL, toJsonLd, fetchApi, listingPath, formatLabelFr, listingImageUrl, EMPTY_PAGE_ROBOTS } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';
import HomeHowItWorks from 'src/sections/home/landing/home-how-it-works';
import FaqAccordion from 'src/components/faq-accordion/faq-accordion';
import { experienceFaq, faqSchema } from 'src/utils/category-faq';

import ToursView from 'src/sections/tours-list/tours-list-view';

// Cached page: built on the first visit, reused for everyone for 10 minutes, then rebuilt in
// the background. Public data only (no login cookie); logged-in users' favourites are loaded
// in the browser by the view.
export const revalidate = 600;

// ----------------------------------------------------------------------

const PAGE_URL = `${SITE_URL}/fr/tours`;
const TITLE = 'Excursions et visites guidées au Maroc | RENTS.ma';
const DESCRIPTION =
  'Réservez des excursions et visites guidées au Maroc avec des partenaires locaux vérifiés : Paradise Valley, désert, côte et plus au départ de Taghazout, Agadir et ailleurs.';
// Section's own cover (it shared the scooter photo for every section)
const SHARE_IMAGE = 'https://cdn.rents.ma/front/categoriescover/tours.jpg';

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
    images: [{ url: SHARE_IMAGE, alt: 'Excursions au Maroc - RENTS.ma' }],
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
      en: `${SITE_URL}/en/tours`,
      fr: PAGE_URL,
      'x-default': `${SITE_URL}/en/tours`,
    },
  },
};

// Empty section (e.g. no tours listed yet): stay out of Google, like the city pages do. Only when
// the API answered; on an API error the page keeps its normal metadata.
export async function generateMetadata() {
  const { ok, data } = await fetchApi('/tour/search?page=1', undefined, 600);
  const total = data?.pagination?.total ?? data?.data?.length ?? 0;
  return ok && total === 0 ? { ...metadata, robots: EMPTY_PAGE_ROBOTS } : metadata;
}

async function getToursData() {
  const { ok, data } = await fetchApi('/tour/search?page=1', undefined, 600);
  if (!ok) {
    // Temporary API problem: don't cache a page without tours (it stayed empty for 10 minutes).
    // This visit is rendered fresh, and a cached page that already exists keeps being served,
    // as on the home page.
    noStore();
    return null;
  }
  return data;
}

export default async function ToursPage() {
  const listingData = await getToursData();
  const tours = (listingData?.data || []).map((item) => item.attributes).filter((item) => item?.url && item?.city);

  // City pages that really have tours.
  const cities = [...new Set(tours.map((tour) => tour.city.toLowerCase()))];

  const faqMin = Math.min(...tours.map((l) => Number(l.price)).filter((n) => n > 0));
  const faq = experienceFaq({ lang: 'fr', kind: 'tours', place: 'au Maroc', total: tours.length, minPrice: Number.isFinite(faqMin) ? faqMin : 0 });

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
        ...(tours.length > 0 && { mainEntity: { '@id': `${PAGE_URL}/#tours` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: 'Excursions', item: PAGE_URL },
        ],
      },
      ...(tours.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${PAGE_URL}/#tours`,
              name: 'Excursions au Maroc',
              numberOfItems: tours.length,
              itemListElement: tours.map((tour, index) => {
                const image = listingImageUrl(tour.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}${listingPath({ ...tour, category: 'tours' }, 'fr')}`,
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
        id="tours-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      <ToursView listingData={listingData} heroTitle="Excursions et visites guidées au Maroc" />

      {/* Server-rendered heading, intro and links for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        {/* How booking works, before the details (same three steps as the home page) */}
        <Box sx={{ mb: { xs: 8, md: 10 } }}>
          <HomeHowItWorks start />
        </Box>

        <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
          À propos des excursions au Maroc
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: cities.length ? 4 : 0 }}>
          Excursions et visites guidées avec des partenaires locaux vérifiés. Comparez les itinéraires et les prix en
          MAD, et réservez en ligne sur RENTS.ma.
        </Typography>

        {cities.length > 0 && (
          <>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
              Excursions par ville de départ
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
                  <Link href={`/fr/tours/${city}`}>Excursions depuis {formatLabelFr(city)}</Link>
                </li>
              ))}
            </Box>
          </>
        )}
        {faq.length > 0 && (
          <Box sx={{ mt: 6, maxWidth: 820 }}>
            <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
              Questions sur les excursions au Maroc
            </Typography>
            <FaqAccordion items={faq} />
          </Box>
        )}
      </Container>
    </MainLayout>
  );
}
