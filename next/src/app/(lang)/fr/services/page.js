import Link from 'next/link';
import { unstable_noStore as noStore } from 'next/cache';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { SITE_URL, toJsonLd, fetchApi, inCityFr, listingPath, listingImageUrl, EMPTY_PAGE_ROBOTS } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';
import HomeHowItWorks from 'src/sections/home/landing/home-how-it-works';

import ServicesView from 'src/sections/services-list/services-list-view';

// Cached page: built on the first visit, reused for everyone for 10 minutes, then rebuilt in
// the background. Public data only (no login cookie); logged-in users' favourites are loaded
// in the browser by the view.
export const revalidate = 600;

// ----------------------------------------------------------------------

const PAGE_URL = `${SITE_URL}/fr/services`;
const TITLE = 'Consigne bagages et planches au Maroc | RENTS.ma';
const DESCRIPTION =
  'Services pour votre séjour au Maroc : consigne à bagages et planches de surf et plus, auprès de partenaires vérifiés à Tamraght, Taghazout et Agadir.';
// Section's own cover (it shared the scooter photo for every section)
// Real storage room from a Tamraght listing: services.jpg was a foreign beach-rescue photo
const SHARE_IMAGE =
  'https://cdn.rents.ma/storage/listinglarge/services/services-for-rent-in-tamraght_6ae1f33796d97.webp';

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
    images: [{ url: SHARE_IMAGE, alt: 'Services au Maroc - RENTS.ma' }],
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
      en: `${SITE_URL}/en/services`,
      fr: PAGE_URL,
      'x-default': `${SITE_URL}/en/services`,
    },
  },
};

// Empty section (e.g. no tours listed yet): stay out of Google, like the city pages do. Only when
// the API answered; on an API error the page keeps its normal metadata.
export async function generateMetadata() {
  const { ok, data } = await fetchApi('/service/search?page=1', undefined, 600);
  const total = data?.pagination?.total ?? data?.data?.length ?? 0;
  return ok && total === 0 ? { ...metadata, robots: EMPTY_PAGE_ROBOTS } : metadata;
}

async function getServicesData() {
  const { ok, data } = await fetchApi('/service/search?page=1', undefined, 600);
  if (!ok) {
    // Temporary API problem: don't cache a page without services (it stayed empty for 10 minutes).
    // This visit is rendered fresh, and a cached page that already exists keeps being served,
    // as on the home page.
    noStore();
    return null;
  }
  return data;
}

export default async function ServicesPage() {
  const listingData = await getServicesData();
  const services = (listingData?.data || []).map((item) => item.attributes).filter((item) => item?.url && item?.city);

  // City pages that really have services.
  const cities = [...new Set(services.map((service) => service.city.toLowerCase()))];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${PAGE_URL}/#webpage`,
        url: PAGE_URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        breadcrumb: { '@id': `${PAGE_URL}/#breadcrumb` },
        ...(services.length > 0 && { mainEntity: { '@id': `${PAGE_URL}/#services` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: 'Services', item: PAGE_URL },
        ],
      },
      ...(services.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${PAGE_URL}/#services`,
              name: 'Services au Maroc',
              numberOfItems: services.length,
              itemListElement: services.map((service, index) => {
                const image = listingImageUrl(service.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}${listingPath({ ...service, category: 'services' }, 'fr')}`,
                  name: service.title,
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
        id="services-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      <ServicesView listingData={listingData} heroTitle="Services pour voyageurs au Maroc : consigne bagages et planches de surf" />

      {/* Server-rendered heading, intro and links for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        {/* How booking works, before the details (same three steps as the home page) */}
        <Box sx={{ mb: { xs: 8, md: 10 } }}>
          <HomeHowItWorks start />
        </Box>

        <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
          À propos des services pour voyageurs
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: cities.length ? 4 : 0 }}>
          Déposez vos bagages et vos planches de surf, et réservez d&apos;autres services pour votre séjour auprès de
          partenaires vérifiés. Comparez les prix en MAD et réservez en ligne sur RENTS.ma.
        </Typography>

        {cities.length > 0 && (
          <>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
              Services par ville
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
                  <Link href={`/fr/services/${city}`}>Services {inCityFr(city)}</Link>
                </li>
              ))}
            </Box>
          </>
        )}
      </Container>
    </MainLayout>
  );
}
