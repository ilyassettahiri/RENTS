import Link from 'next/link';
import PropTypes from 'prop-types';
import { notFound, permanentRedirect } from 'next/navigation';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import {
  SITE_URL,
  toJsonLd,
  CATEGORIES,
  formatLabel,
  isKnownCity,
  listingPath,
  categoryPath,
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

// "car-rentals" -> { singular: "car", config: { plural: "cars", label: "Car" } }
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

  const cityName = formatLabel(city);
  const { ok, data } = await getCategoryData(city, config.plural);
  const total = getTotal(data);

  const title = `${categoryHeading(config, 'en')} in ${cityName} | RENTS.ma`;
  const description = `${categoryHeading(config, 'en', true)} in ${cityName}, Morocco from verified local partners. Compare prices in MAD, check availability and book online on RENTS.ma.`;
  const pageUrl = `${SITE_URL}${categoryPath(city, singular)}`;
  const image = categoryCoverUrl(config.plural);

  return {
    title,
    description,
    // Empty category pages stay out of Google (only when the API answered, not on API errors).
    ...(ok && total === 0 && { robots: EMPTY_PAGE_ROBOTS }),
    openGraph: {
      type: 'website',
      siteName: 'RENTS.ma',
      locale: 'en_US',
      url: pageUrl,
      title,
      description,
      images: [{ url: image, alt: `${categoryHeading(config, 'en', true)} in ${cityName}` }],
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
        en: pageUrl,
        fr: `${SITE_URL}${categoryPath(city, singular, 'fr')}`,
        'x-default': pageUrl,
      },
    },
    other: {
      'geo.region': 'MA',
      'geo.placename': `${cityName}, Morocco`,
    },
  };
}

export default async function HomeCategoryPage({ params }) {
  const { city } = params;
  const { singular, config } = parseCategory(params.category);

  // Old plural addresses (/en/tamraght/cars-rentals) move to the real page (/en/tamraght/car-rentals).
  if (!config && PLURAL_TO_SINGULAR[singular]) {
    permanentRedirect(categoryPath(city, PLURAL_TO_SINGULAR[singular]));
  }
  // Unknown categories (/en/tamraght/xyz-rentals) get a 404.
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

  const cityName = formatLabel(city);
  const {label} = config;
  const pageUrl = `${SITE_URL}${categoryPath(city, singular)}`;
  const listings = (data?.data || []).map((item) => item.attributes).filter((item) => item?.url);
  const minPrice = Math.min(...listings.map((l) => Number(l.price)).filter((n) => n > 0));
  const faq = categoryFaq({ lang: 'en', label, place: cityName, total, minPrice: Number.isFinite(minPrice) ? minPrice : 0, kind: config.faqKind });

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}/#webpage`,
        url: pageUrl,
        name: `${categoryHeading(config, 'en')} in ${cityName} | RENTS.ma`,
        inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE_URL}/en/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        ...(listings.length > 0 && { mainEntity: { '@id': `${pageUrl}/#listings` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
          { '@type': 'ListItem', position: 2, name: cityName, item: `${SITE_URL}/en/${city}` },
          { '@type': 'ListItem', position: 3, name: `${categoryHeading(config, 'en')}`, item: pageUrl },
        ],
      },
      ...(faq.length > 0 ? [faqSchema(faq, pageUrl, 'en')] : []),
      ...(listings.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${pageUrl}/#listings`,
              name: `${categoryHeading(config, 'en', true)} in ${cityName}`,
              numberOfItems: listings.length,
              itemListElement: listings.map((listing, index) => {
                const image = listingImageUrl(listing.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}${listingPath(listing)}`,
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
        heroTitle={`${categoryHeading(config, 'en')} in ${cityName}`}
      />

      {/* Server-rendered heading and intro for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        {/* How booking works, before the details (same three steps as the home page) */}
        <Box sx={{ mb: { xs: 8, md: 10 } }}>
          <HomeHowItWorks />
        </Box>

        <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
          {categoryHeading(config, 'en', true)} in {cityName}: what to know
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: 2 }}>
          {total > 0
            ? `${total} ${label.toLowerCase()} rental${total === 1 ? '' : 's'} available in ${cityName} from verified local partners. Compare prices in MAD, book online and pay the company at pickup.`
            : `There are no ${label.toLowerCase()} rentals listed in ${cityName} yet.`}
        </Typography>
        <Typography variant="body2" sx={{ '& a': { color: 'text.primary', fontWeight: 600 } }}>
          <Link href={`/en/${city}`}>See all rentals in {cityName}</Link>
        </Typography>

        {faq.length > 0 && (
          <Container disableGutters maxWidth={false} sx={{ mt: 6, maxWidth: 820, mx: 0 }}>
            <Typography component="h2" variant="h5" sx={{ mb: 2, fontSize: { xs: 20, md: 24 } }}>
              Questions about {label.toLowerCase()} rentals in {cityName}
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
