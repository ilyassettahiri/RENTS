import Link from 'next/link';
import PropTypes from 'prop-types';
import { notFound } from 'next/navigation';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import {
  perFr,
  SITE_URL,
  toJsonLd,
  inCityFr,
  stripHtml,
  formatLabel,
  listingPath,
  formatLabelFr,
  hasDetailPage,
  storeImageUrl,
  fetchApiOrThrow,
  listingImageUrl,
  metaDescription, largeFromSmall, canonicalSlug } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import StoreView from 'src/sections/store/store-view';

// Cached page: built on its first visit, reused for everyone for 10 minutes, then rebuilt in
// the background. Public data only (no login cookie). Booked dates and favourites are
// reloaded in the browser by the view, so the calendar is always current.
export const revalidate = 600;

// No pages are built in advance; without this function Next.js 14 renders them fresh every time.
export async function generateStaticParams() {
  return [];
}

// ----------------------------------------------------------------------

const FALLBACK_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

async function getStoreData(url) {
  const { data } = await fetchApiOrThrow(`/stores/${url}`, undefined, 600);
  return data?.data ? data : null;
}

function getAttributes(storeData) {
  return storeData.data.attributes || storeData.data;
}

function getStoreName(attributes, url) {
  return attributes.name?.trim() || formatLabel(url);
}

function getDescription(attributes, fallback) {
  const meta = attributes.meta_description?.trim();
  if (meta) return metaDescription(meta);
  const plain = metaDescription(attributes.description);
  return plain || fallback;
}

export async function generateMetadata({ params }) {
  const { url } = params;
  const storeData = await getStoreData(url);
  if (!storeData) return {};

  const attributes = getAttributes(storeData);
  const storeName = getStoreName(attributes, url);
  const where = attributes.city ? inCityFr(attributes.city) : 'au Maroc';
  const title = `${storeName} – Locations ${where} | RENTS.ma`;
  const description = getDescription(
    attributes,
    `${storeName} est un partenaire local vérifié sur RENTS.ma ${where}. Voir toutes ses locations, ses prix en MAD et ses avis.`
  );
  // Link previews: the store's own photo is a 2000px / ~630 KB original, too heavy for WhatsApp
  // previews; use its first listing's large photo (700px, ~130 KB) when there is one.
  const firstListingPicture = (attributes.listings || [])[0]?.attributes?.picture;
  const image =
    largeFromSmall(firstListingPicture) ||
    storeImageUrl(attributes.picture || attributes.profile) ||
    FALLBACK_IMAGE;
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/fr/store/${slug}`;
  const enUrl = `${SITE_URL}/en/store/${slug}`;

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      siteName: 'RENTS.ma',
      locale: 'fr_FR',
      url: pageUrl,
      title,
      description,
      images: [{ url: image, alt: storeName }],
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
        en: enUrl,
        fr: pageUrl,
        'x-default': enUrl,
      },
    },
  };
}

// The store view gets the store data inside the page. Each listing photo carried a long alt
// text (big stores: ~240 KB). Keep every field the filters and sorting use; photos keep only
// their file name, which is all the cards read.
function slimStoreListingImages(storeData) {
  const attributes = storeData?.data?.attributes;
  if (!attributes?.listings) return storeData;
  return {
    ...storeData,
    data: {
      ...storeData.data,
      attributes: {
        ...attributes,
        listings: attributes.listings.map((listing) => ({
          ...listing,
          attributes: {
            ...listing.attributes,
            images: (listing.attributes?.images || []).map(({ picturesmall }) => ({ picturesmall })),
          },
        })),
      },
    },
  };
}

export default async function StorePage({ params }) {
  const { url } = params;
  const storeData = await getStoreData(url);

  if (!storeData) {
    notFound();
  }

  const attributes = getAttributes(storeData);
  const storeName = getStoreName(attributes, url);
  const cityName = attributes.city ? formatLabelFr(attributes.city) : null;
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/fr/store/${slug}`;
  const fullDescription = stripHtml(attributes.description);
  const description = getDescription(attributes, `${storeName}, partenaire local vérifié sur RENTS.ma.`);
  // Only listings that have a page (excursions have no detail route yet).
  const listings = (attributes.listings || []).map((item) => item.attributes || item).filter(hasDetailPage);

  const images = [attributes.picture, attributes.profile].map(storeImageUrl).filter(Boolean);
  const ratingValue = Number(attributes.average_rating);
  const reviewCount = Number(attributes.total_reviews);

  // The partner as a local business, with only real data.
  const business = {
    '@type': 'LocalBusiness',
    '@id': `${pageUrl}/#business`,
    name: storeName,
    description,
    url: pageUrl,
    image: images.length ? images : [FALLBACK_IMAGE],
    ...(attributes.phone && { telephone: attributes.phone }),
    ...((attributes.address || attributes.city) && {
      address: {
        '@type': 'PostalAddress',
        ...(attributes.address && { streetAddress: attributes.address }),
        ...(cityName && { addressLocality: cityName }),
        ...(attributes.zip && { postalCode: String(attributes.zip) }),
        addressCountry: 'MA',
      },
    }),
    ...(reviewCount > 0 &&
      ratingValue > 0 && {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: ratingValue.toFixed(1),
          reviewCount,
          bestRating: 5,
          worstRating: 1,
        },
      }),
    ...(listings.length > 0 && { hasOfferCatalog: { '@id': `${pageUrl}/#listings` } }),
  };

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}/#webpage`,
        url: pageUrl,
        name: `${storeName} | RENTS.ma`,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        mainEntity: { '@id': `${pageUrl}/#business` },
      },
      business,
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: 'Boutiques', item: `${SITE_URL}/fr/stores` },
          { '@type': 'ListItem', position: 3, name: storeName, item: pageUrl },
        ],
      },
      ...(listings.length > 0
        ? [
            {
              '@type': 'OfferCatalog',
              '@id': `${pageUrl}/#listings`,
              name: `Locations de ${storeName}`,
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
    <MainLayout>
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="store-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      <StoreView params={params} storeData={slimStoreListingImages(storeData)} />

      {/* Server-rendered heading, description and rental links (the view above loads in the browser) */}
      <Container component="section" sx={{ pb: { xs: 8, md: 10 } }}>
        <Typography component="h2" variant="h4" sx={{ mb: 2 }}>
          {storeName}
          {attributes.city ? ` – Locations ${inCityFr(attributes.city)}` : ''}
        </Typography>
        {fullDescription && (
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: 4 }}>
            {fullDescription}
          </Typography>
        )}

        {listings.length > 0 && (
          <>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
              Locations de {storeName}
            </Typography>
            <Box
              component="ul"
              sx={{
                m: 0,
                p: 0,
                listStyle: 'none',
                display: 'grid',
                gap: 1.5,
                gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
                '& a': { color: 'text.primary', textDecoration: 'none' },
                '& a:hover': { textDecoration: 'underline' },
              }}
            >
              {listings.map((listing) => (
                <li key={listing.id ?? listing.url}>
                  <Link href={listingPath(listing, 'fr')}>{listing.title}</Link>
                  {Number(listing.price) > 0 && (
                    <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
                      {' '}
                      · {Number(listing.price)} {listing.currency || 'MAD'} / {perFr(listing.per, listing.category)}
                    </Typography>
                  )}
                </li>
              ))}
            </Box>
          </>
        )}

        <Typography variant="body2" sx={{ mt: 4, '& a': { color: 'text.primary', fontWeight: 600 } }}>
          <Link href="/fr/stores">Voir tous les partenaires de location</Link>
        </Typography>
      </Container>
    </MainLayout>
  );
}

StorePage.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
};
