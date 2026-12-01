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
  CATEGORIES,
  isKnownCity,
  categoryPath,
  formatLabelFr,
  fetchApiOrThrow,
  categoryCoverUrl,
  EMPTY_PAGE_ROBOTS,
  PLURAL_TO_SINGULAR, getListedCategories, categoryHeading } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';
import HomeHowItWorks from 'src/sections/home/landing/home-how-it-works';
import FaqAccordion from 'src/components/faq-accordion/faq-accordion';

import HomeViewCity from 'src/sections/home/home-view-city';
import { categoryFaq, faqSchema } from 'src/utils/category-faq';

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

const SECTION_LABELS = {
  services: 'Services',
  activities: 'Activités',
  tours: 'Excursions',
};

async function getCityData(city) {
  return fetchApiOrThrow(`/search/${city}?page=1`, undefined, 600);
}

function getTotal(data) {
  return data?.pagination?.total ?? data?.data?.length ?? 0;
}

// Links to the category / section pages that really have listings in this city.
function getCityLinks(data, city) {
  const seen = new Set();
  const links = [];
  (data?.data || []).forEach(({ attributes = {} }) => {
    const { category } = attributes;
    if (!category || seen.has(category)) return;
    seen.add(category);

    const singular = PLURAL_TO_SINGULAR[category];
    if (singular) {
      links.push({
        label: `${categoryHeading(CATEGORIES[singular], 'fr')} ${inCityFr(city)}`,
        href: categoryPath(city, singular, 'fr'),
      });
    } else if (SECTION_LABELS[category]) {
      links.push({
        label: `${SECTION_LABELS[category]} ${inCityFr(city)}`,
        href: `/fr/${category}/${city}`,
      });
    }
  });
  return links;
}

export async function generateMetadata({ params }) {
  const { city } = params;
  const { ok, data } = await getCityData(city);
  const total = getTotal(data);

  // Shorter than before (70–73 chars were cut in results); /fr/morocco had the home page's title.
  const title =
    city === 'morocco'
      ? 'Toutes les locations au Maroc : scooters, voitures, surf | RENTS.ma'
      : `Location scooters, voitures et surf ${inCityFr(city)} | RENTS.ma`;
  const description = `Trouvez votre location ${inCityFr(city)} : scooters avec porte-planche, voitures, matériel de surf et plus, de sociétés vérifiées. Réservation en ligne.`;
  const pageUrl = `${SITE_URL}/fr/${city}`;
  const image = categoryCoverUrl('motorcycles');

  return {
    title,
    description,
    // Empty city pages stay out of Google (only when the API answered, not on API errors).
    ...(ok && total === 0 && { robots: EMPTY_PAGE_ROBOTS }),
    openGraph: {
      type: 'website',
      siteName: 'RENTS.ma',
      locale: 'fr_FR',
      url: pageUrl,
      title,
      description,
      images: [{ url: image, alt: `Locations ${inCityFr(city)} - RENTS.ma` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        en: `${SITE_URL}/en/${city}`,
        fr: pageUrl,
        'x-default': `${SITE_URL}/en/${city}`,
      },
    },
    other: {
      'geo.region': 'MA',
      'geo.placename': `${formatLabelFr(city)}, Maroc`,
    },
  };
}

export default async function HomeCityPage({ params }) {
  const { city } = params;
  const cityName = formatLabelFr(city);
  const { ok, data } = await getCityData(city);
  // Category buttons and search: only categories that have listings
  const listedCategories = await getListedCategories();
  const total = getTotal(data);

  // Made-up slugs (/fr/xyz, /fr/search…) get a 404 instead of an empty indexable page.
  if (!isKnownCity(city) && (!ok || total === 0)) {
    notFound();
  }

  const pageUrl = `${SITE_URL}/fr/${city}`;
  const cityLinks = getCityLinks(data, city);
  const cityListings = (data?.data || []).map((item) => item.attributes || {});
  const minPrice = Math.min(...cityListings.map((l) => Number(l.price)).filter((n) => n > 0));
  const faq = categoryFaq({ lang: 'fr', label: null, place: inCityFr(city), total, minPrice: Number.isFinite(minPrice) ? minPrice : 0 });

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}/#webpage`,
        url: pageUrl,
        name: `Locations ${inCityFr(city)} | RENTS.ma`,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        ...(cityLinks.length > 0 && { mainEntity: { '@id': `${pageUrl}/#categories` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: cityName, item: pageUrl },
        ],
      },
      ...(faq.length > 0 ? [faqSchema(faq, pageUrl, 'fr')] : []),
      ...(cityLinks.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${pageUrl}/#categories`,
              name: `Locations ${inCityFr(city)}`,
              itemListElement: cityLinks.map((link, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: link.label,
                url: `${SITE_URL}${link.href}`,
              })),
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
        id="city-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      <HomeViewCity listedCategories={listedCategories}
        listingData={data}
        params={params}
        heroTitle={`Location ${inCityFr(city)} : scooters, voitures et matériel de surf`}
      />

      {/* Server-rendered heading, intro and links for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        {/* How booking works, before the details (same three steps as the home page) */}
        <Box sx={{ mb: { xs: 8, md: 10 } }}>
          <HomeHowItWorks />
        </Box>

        <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
          Louer {inCityFr(city)} avec RENTS.ma
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: cityLinks.length ? 4 : 0 }}>
          {total > 0
            ? `${total} location${total === 1 ? '' : 's'} disponible${total === 1 ? '' : 's'} ${inCityFr(city)} auprès de partenaires locaux vérifiés sur RENTS.ma. Comparez les prix en MAD, réservez en ligne et payez le loueur sur place.`
            : `Aucune location n'est encore disponible ${inCityFr(city)}. Découvrez les locations à Taghazout, Tamraght et Agadir sur RENTS.ma.`}
        </Typography>

        {cityLinks.length > 0 && (
          <>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
              Parcourir les locations {inCityFr(city)}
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
              {cityLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </Box>
          </>
        )}

        {faq.length > 0 && (
          <Box sx={{ mt: 6, maxWidth: 820 }}>
            <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
              Questions sur la location {inCityFr(city)}
            </Typography>
            <FaqAccordion items={faq} />
          </Box>
        )}
      </Container>
    </MainLayout>
  );
}

HomeCityPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
  }).isRequired,
};
