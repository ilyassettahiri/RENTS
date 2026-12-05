import Link from 'next/link';
import PropTypes from 'prop-types';
import { notFound } from 'next/navigation';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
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

import ServicesListViewCity from 'src/sections/services-list/services-list-view-city';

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
// Real storage room from a Tamraght listing: services.jpg was a foreign beach-rescue photo
const SHARE_IMAGE =
  'https://cdn.rents.ma/storage/listinglarge/services/services-for-rent-in-tamraght_6ae1f33796d97.webp';

async function getServicesData(city) {
  return fetchApiOrThrow(`/searchservice/${city}?page=1`, undefined, 600);
}

function getTotal(data) {
  return data?.pagination?.total ?? data?.data?.length ?? 0;
}

export async function generateMetadata({ params }) {
  const { city } = params;
  const { ok, data } = await getServicesData(city);
  const total = getTotal(data);

  const title = `Services ${inCityFr(city)} : consigne bagages et planches | RENTS.ma`;
  const description = `Réservez des services ${inCityFr(city)} : consigne à bagages et planches de surf et plus, auprès de partenaires vérifiés. Prix en MAD sur RENTS.ma.`;
  const pageUrl = `${SITE_URL}/fr/services/${city}`;
  const enUrl = `${SITE_URL}/en/services/${city}`;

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
      images: [{ url: SHARE_IMAGE, alt: `Services ${inCityFr(city)} - RENTS.ma` }],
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

export default async function ServicesPageCity({ params }) {
  const { city } = params;
  const { ok, data } = await getServicesData(city);
  const total = getTotal(data);

  // Made-up city slugs get a 404 instead of an empty indexable page.
  if (!isKnownCity(city) && (!ok || total === 0)) {
    notFound();
  }

  const cityName = formatLabelFr(city);
  const pageUrl = `${SITE_URL}/fr/services/${city}`;
  const services = (data?.data || []).map((item) => item.attributes).filter((item) => item?.url);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}/#webpage`,
        url: pageUrl,
        name: `Services ${inCityFr(city)} | RENTS.ma`,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        ...(services.length > 0 && { mainEntity: { '@id': `${pageUrl}/#services` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE_URL}/fr/services` },
          { '@type': 'ListItem', position: 3, name: cityName, item: pageUrl },
        ],
      },
      ...(services.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${pageUrl}/#services`,
              name: `Services ${inCityFr(city)}`,
              numberOfItems: services.length,
              itemListElement: services.map((service, index) => {
                const image = listingImageUrl(service.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}${listingPath({ category: 'services', city: service.city || city, url: service.url }, 'fr')}`,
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
        id="services-city-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      <ServicesListViewCity listingData={data} params={params} heroTitle={`Services ${inCityFr(city)} : consigne bagages et planches de surf`} />

      {/* Server-rendered heading and intro for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        {/* How booking works, before the details (same three steps as the home page) */}
        <Box sx={{ mb: { xs: 8, md: 10 } }}>
          <HomeHowItWorks start />
        </Box>

        <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
          À propos des services {inCityFr(city)}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: 2 }}>
          {total > 0
            ? `${total} service${total === 1 ? '' : 's'} disponible${total === 1 ? '' : 's'} ${inCityFr(city)} auprès de partenaires locaux vérifiés. Comparez les prix en MAD et réservez en ligne sur RENTS.ma.`
            : `Services locaux ${inCityFr(city)} auprès de partenaires vérifiés sur RENTS.ma.`}
        </Typography>
        <Typography
          variant="body2"
          sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', '& a': { color: 'text.primary', fontWeight: 600 } }}
        >
          <Link href="/fr/services">Tous les services au Maroc</Link>
          {isKnownCity(city) && <Link href={`/fr/${city}`}>Locations {inCityFr(city)}</Link>}
        </Typography>
      </Container>
    </MainLayout>
  );
}

ServicesPageCity.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
