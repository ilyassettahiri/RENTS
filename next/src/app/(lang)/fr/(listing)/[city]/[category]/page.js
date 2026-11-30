import Link from 'next/link';
import PropTypes from 'prop-types';
import { notFound, permanentRedirect } from 'next/navigation';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import {
  SITE_URL,
  toJsonLd,
  inCityFr,
  CATEGORIES,
  isKnownCity,
  listingPath,
  categoryPath,
  formatLabelFr,
  fetchApiOrThrow,
  listingImageUrl,
  categoryCoverUrl,
  EMPTY_PAGE_ROBOTS,
  PLURAL_TO_SINGULAR, getListedCategories, categoryHeading } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';
import HomeHowItWorks from 'src/sections/home/landing/home-how-it-works';
import FaqAccordion from 'src/components/faq-accordion/faq-accordion';

import HomeViewCategory from 'src/sections/home/home-view-category';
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

// "car-rentals" -> { singular: "car", config: { plural: "cars", fr: "voitures" } }
function parseCategory(rawCategory = '') {
  const singular = rawCategory.replace(/-rentals$/, '');
  return { singular, config: CATEGORIES[singular] || null };
}

async function getCategoryData(city, plural) {
  return fetchApiOrThrow(`/search/${city}/${plural}?page=1`, undefined, 600);
}

function getTotal(data) {
  return data?.pagination?.total ?? data?.data?.length ?? 0;
}

export async function generateMetadata({ params }) {
  const { city } = params;
  const { singular, config } = parseCategory(params.category);
  if (!config) return {};

  const { ok, data } = await getCategoryData(city, config.plural);
  const total = getTotal(data);

  const title = `${categoryHeading(config, 'fr')} ${inCityFr(city)} | RENTS.ma`;
  const description = `${categoryHeading(config, 'fr')} ${inCityFr(city)} auprès de partenaires locaux vérifiés. Comparez les prix en MAD, vérifiez les disponibilités et réservez en ligne sur RENTS.ma.`;
  const pageUrl = `${SITE_URL}${categoryPath(city, singular, 'fr')}`;
  const image = categoryCoverUrl(config.plural);

  return {
    title,
    description,
    // Empty category pages stay out of Google (only when the API answered, not on API errors).
    ...(ok && total === 0 && { robots: EMPTY_PAGE_ROBOTS }),
    openGraph: {
      type: 'website',
      siteName: 'RENTS.ma',
      locale: 'fr_FR',
      url: pageUrl,
      title,
      description,
      images: [{ url: image, alt: `${categoryHeading(config, 'fr')} ${inCityFr(city)}` }],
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
        en: `${SITE_URL}${categoryPath(city, singular, 'en')}`,
        fr: pageUrl,
        'x-default': `${SITE_URL}${categoryPath(city, singular, 'en')}`,
      },
    },
    other: {
      'geo.region': 'MA',
      'geo.placename': `${formatLabelFr(city)}, Maroc`,
    },
  };
}

export default async function HomeCategoryPage({ params }) {
  const { city } = params;
  const { singular, config } = parseCategory(params.category);

  // Old plural addresses (/fr/tamraght/cars-rentals) move to the real page (/fr/tamraght/car-rentals).
  if (!config && PLURAL_TO_SINGULAR[singular]) {
    permanentRedirect(categoryPath(city, PLURAL_TO_SINGULAR[singular], 'fr'));
  }
  // Unknown categories (/fr/tamraght/xyz-rentals) get a 404.
  if (!config) {
    notFound();
  }

  const { ok, data } = await getCategoryData(city, config.plural);
  // Category buttons and search: only categories that have listings
  const listedCategories = await getListedCategories();
  const total = getTotal(data);

  // Unknown cities with nothing listed get a 404 instead of an empty indexable page.
  if (!isKnownCity(city) && (!ok || total === 0)) {
    notFound();
  }

  const cityName = formatLabelFr(city);
  const pageUrl = `${SITE_URL}${categoryPath(city, singular, 'fr')}`;
  const listings = (data?.data || []).map((item) => item.attributes).filter((item) => item?.url);
  const minPrice = Math.min(...listings.map((l) => Number(l.price)).filter((n) => n > 0));
  const faq = categoryFaq({ lang: 'fr', label: config.fr, place: inCityFr(city), total, minPrice: Number.isFinite(minPrice) ? minPrice : 0, kind: config.faqKind });

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}/#webpage`,
        url: pageUrl,
        name: `${categoryHeading(config, 'fr')} ${inCityFr(city)} | RENTS.ma`,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        ...(listings.length > 0 && { mainEntity: { '@id': `${pageUrl}/#listings` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: cityName, item: `${SITE_URL}/fr/${city}` },
          { '@type': 'ListItem', position: 3, name: `${categoryHeading(config, 'fr')}`, item: pageUrl },
        ],
      },
      ...(faq.length > 0 ? [faqSchema(faq, pageUrl, 'fr')] : []),
      ...(listings.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${pageUrl}/#listings`,
              name: `${categoryHeading(config, 'fr')} ${inCityFr(city)}`,
              numberOfItems: listings.length,
              itemListElement: listings.map((listing, index) => {
                const image = listingImageUrl(listing.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}${listingPath(listing, 'fr')}`,
                  name: listing.title,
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
        id="category-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      <HomeViewCategory listedCategories={listedCategories}
        listingData={data}
        params={params}
        category={config.plural}
        heroTitle={`${categoryHeading(config, 'fr')} ${inCityFr(city)}`}
      />

      {/* Server-rendered heading and intro for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        {/* How booking works, before the details (same three steps as the home page) */}
        <Box sx={{ mb: { xs: 8, md: 10 } }}>
          <HomeHowItWorks />
        </Box>

        <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
          {categoryHeading(config, 'fr')} {inCityFr(city)} : ce qu&apos;il faut savoir
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: 2 }}>
          {total > 0
            ? `${total} location${total === 1 ? '' : 's'} de ${config.fr} disponible${total === 1 ? '' : 's'} ${inCityFr(city)} auprès de partenaires locaux vérifiés. Comparez les prix en MAD, réservez en ligne et payez le loueur sur place.`
            : `Aucune location de ${config.fr} n'est encore disponible ${inCityFr(city)}.`}
        </Typography>
        <Typography variant="body2" sx={{ '& a': { color: 'text.primary', fontWeight: 600 } }}>
          <Link href={`/fr/${city}`}>Voir toutes les locations {inCityFr(city)}</Link>
        </Typography>

        {faq.length > 0 && (
          <Container disableGutters maxWidth={false} sx={{ mt: 6, maxWidth: 820, mx: 0 }}>
            <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
              Questions sur la location de {config.fr} {inCityFr(city)}
            </Typography>
            <FaqAccordion items={faq} />
          </Container>
        )}
      </Container>
    </MainLayout>
  );
}

HomeCategoryPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};
