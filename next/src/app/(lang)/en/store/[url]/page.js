import Link from 'next/link';
import PropTypes from 'prop-types';
import { notFound } from 'next/navigation';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import {
  SITE_URL,
  toJsonLd,
  stripHtml,
  formatLabel,
  listingPath,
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
  const cityName = attributes.city ? formatLabel(attributes.city) : 'Morocco';
  const title = `${storeName} – Rentals in ${cityName} | RENTS.ma`;
  const description = getDescription(
    attributes,
    `${storeName} is a verified local partner on RENTS.ma in ${cityName}. See all rentals, prices in MAD and reviews.`
  );
  // Link previews: the store's own photo is a 2000px / ~630 KB original, too heavy for WhatsApp
  // previews; use its first listing's large photo (700px, ~130 KB) when there is one.
  const firstListingPicture = (attributes.listings || [])[0]?.attributes?.picture;
  const image =
    largeFromSmall(firstListingPicture) ||
    storeImageUrl(attributes.picture || attributes.profile) ||
    FALLBACK_IMAGE;
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/en/store/${slug}`;

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      siteName: 'RENTS.ma',
      locale: 'en_US',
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
        en: pageUrl,
        fr: `${SITE_URL}/fr/store/${slug}`,
        'x-default': pageUrl,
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
  const cityName = attributes.city ? formatLabel(attributes.city) : null;
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/en/store/${slug}`;
  const fullDescription = stripHtml(attributes.description);
  const description = getDescription(attributes, `${storeName}, verified local partner on RENTS.ma.`);
  // Only listings that have a page (excursions have no detail route yet).
  const listings = (attributes.listings || []).map((item) => item.attributes || item).filter(hasDetailPage);

  const images = [attributes.picture, attributes.profile].map(storeImageUrl).filter(Boolean);
  const ratingValue = Number(attributes.average_rating);
  const reviewCount = Number(attributes.total_reviews);

  // The partner as a local business, with only real data (no "Morocco" street, no fake price range).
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
        inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE_URL}/en/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        mainEntity: { '@id': `${pageUrl}/#business` },
      },
      business,
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
          { '@type': 'ListItem', position: 2, name: 'Stores', item: `${SITE_URL}/en/stores` },
          { '@type': 'ListItem', position: 3, name: storeName, item: pageUrl },
        ],
      },
      ...(listings.length > 0
        ? [
            {
              '@type': 'OfferCatalog',
              '@id': `${pageUrl}/#listings`,
              name: `Rentals from ${storeName}`,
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
          {cityName ? ` – Rentals in ${cityName}` : ''}
        </Typography>
        {fullDescription && (
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: 4 }}>
            {fullDescription}
          </Typography>
        )}

        {listings.length > 0 && (
          <>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
              Rentals from {storeName}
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
                  <Link href={listingPath(listing)}>{listing.title}</Link>
                  {Number(listing.price) > 0 && (
                    <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
                      {' '}
                      · {Number(listing.price)} {listing.currency || 'MAD'}
                      {listing.per ? ` / ${String(listing.per).toLowerCase()}` : ''}
                    </Typography>
                  )}
                </li>
              ))}
            </Box>
          </>
        )}

        <Typography variant="body2" sx={{ mt: 4, '& a': { color: 'text.primary', fontWeight: 600 } }}>
          <Link href="/en/stores">See all rental partners</Link>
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
