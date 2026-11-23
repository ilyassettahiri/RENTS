import PropTypes from 'prop-types';
import { notFound, permanentRedirect } from 'next/navigation';

import {
  SITE_URL,
  toJsonLd,
  stripHtml,
  CATEGORIES,
  formatLabel,
  categoryPath,
  fetchApiOrThrow,
  listingImageUrl,
  listingLargeImageUrl,
  PLURAL_TO_SINGULAR,
  metaDescription, categoryHeading, shareImageUrl, canonicalSlug, sectionListingRedirect } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import ListingView from 'src/sections/listing-page/listing-view';

// Cached page: built on its first visit, reused for everyone for 10 minutes, then rebuilt in
// the background. Public data only (no login cookie). Booked dates and favourites are
// reloaded in the browser by the view, so the calendar is always current.

// UN/CEFACT codes used by schema.org for rental periods.
const PRICE_UNIT_CODES = { hour: 'HUR', day: 'DAY', week: 'WEE', month: 'MON', night: 'DAY' };

export const revalidate = 600;

// No pages are built in advance; without this function Next.js 14 renders them fresh every time.
export async function generateStaticParams() {
  return [];
}

// ----------------------------------------------------------------------

const FALLBACK_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

async function getListingData(category, url) {
  const { data } = await fetchApiOrThrow(`/listings/${category}/${url}`, undefined, 600);
  return data?.data ? data : null;
}

// "motorcycles" -> label "Motorcycle & Scooter" and its category page path.
function getCategoryInfo(category, city) {
  const singular = PLURAL_TO_SINGULAR[category];
  return singular
    ? { label: CATEGORIES[singular].label, heading: categoryHeading(CATEGORIES[singular], 'en'), path: categoryPath(city, singular) }
    : { label: formatLabel(category), heading: `${formatLabel(category)} Rentals`, path: null };
}

function getDescription(attributes, fallback) {
  const meta = attributes.meta_description?.trim();
  if (meta) return metaDescription(meta);
  const plain = metaDescription(attributes.description);
  return plain || fallback;
}

export async function generateMetadata({ params }) {
  const { category, city, url } = params;
  // Services, tours, activities and excursions have their own pages (redirected below)
  if (sectionListingRedirect({ category, city, url }, 'en')) return {};
  const listingData = await getListingData(category, url);
  if (!listingData) return {};

  const attributes = listingData.data.attributes || {};
  const cityName = formatLabel(city);
  const { label } = getCategoryInfo(category, city);

  const listingTitle = attributes.title?.trim() || `${label} for rent in ${cityName}`;
  const title = `${listingTitle} | RENTS.ma`;
  const description = getDescription(
    attributes,
    `${label} for rent in ${cityName}, Morocco from a verified local partner on RENTS.ma.`
  );
  const image = shareImageUrl(attributes) || FALLBACK_IMAGE;
  // Canonical always uses the listing's real city (wrong-city URLs redirect there).
  const canonicalCity = String(attributes.city || '').trim().toLowerCase().replace(/\s+/g, '-') || city;
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/en/${canonicalCity}/${category}/${slug}`;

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
      images: [{ url: image, alt: listingTitle }],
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
        fr: `${SITE_URL}/fr/${canonicalCity}/${category}/${slug}`,
        'x-default': pageUrl,
      },
    },
  };
}

export default async function ListingPage({ params }) {
  const { category, url, city } = params;
  // A service, tour, activity or excursion at the rental-style address: send it to its own page
  // (before asking the rentals API, which crashed for these categories).
  const sectionPath = sectionListingRedirect({ category, city, url }, 'en');
  if (sectionPath) permanentRedirect(sectionPath);

  const listingData = await getListingData(category, url);

  if (!listingData) {
    notFound();
  }

  const attributes = listingData.data.attributes || {};

  // The same listing under another city (/en/xyz/<category>/<url>) was a duplicate page with
  // its own canonical: send it to the listing's real city, like activities, tours and services.
  const realCity = String(attributes.city || '').trim().toLowerCase().replace(/\s+/g, '-');
  if (realCity && realCity !== city) {
    permanentRedirect(`/en/${realCity}/${category}/${url}`);
  }

  // Same listing with different capitals (/RdFFF-1439) answered 200 with its own canonical: a
  // duplicate for Google. Only a case difference redirects, so encoded/accented slugs are safe.
  const realUrl = String(attributes.url || '');
  if (realUrl && realUrl !== url && realUrl.toLowerCase() === String(url).toLowerCase()) {
    permanentRedirect(`/en/${realCity || city}/${category}/${realUrl}`);
  }

  const cityName = formatLabel(city);
  const { label, heading, path: categoryPagePath } = getCategoryInfo(category, city);
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/en/${city}/${category}/${slug}`;
  const listingTitle = attributes.title?.trim() || `${label} for rent in ${cityName}`;
  const description = getDescription(attributes, `${label} for rent in ${cityName}, Morocco.`);

  // First: the small cover photo (attributes.picture). Then the full-size gallery photos.
  const images = [
    listingImageUrl(attributes.picture),
    ...(attributes.images || []).map((img) => listingLargeImageUrl(img?.picture)),
  ].filter(Boolean);

  const seller = attributes.seller?.name
    ? {
        '@type': 'Organization',
        name: attributes.seller.name,
        ...(attributes.seller.url && { url: `${SITE_URL}/en/store/${attributes.seller.url}` }),
      }
    : undefined;

  // Ratings only when there are real reviews.
  const reviews = (attributes.reviewslistings || []).filter((review) => review?.rating);
  const ratingValue = Number(attributes.average_rating);
  const reviewCount = Number(attributes.total_reviews) || reviews.length;

  const price = Number(attributes.price);

  // UN/CEFACT code for the price unit; undefined for per-trip / per-tour prices
  const unitCode = PRICE_UNIT_CODES[String(attributes.per || 'Day').toLowerCase()];
  const product = {
    '@type': 'Product',
    '@id': `${pageUrl}/#product`,
    name: listingTitle,
    description,
    url: pageUrl,
    // data.id is the id inside its category table (a car and a scooter can both be 7): prefix it.
    sku: `${params.category}-${listingData.data.id}`,
    category: `${label} rental`,
    image: images.length ? images : [FALLBACK_IMAGE],
    ...(price > 0 && {
      offers: {
        '@type': 'Offer',
        url: pageUrl,
        price: price.toFixed(2),
        priceCurrency: attributes.currency || 'MAD',
        availability: 'https://schema.org/InStock',
        // The price is per day (or per hour/week/month), not for buying the item. Prices per trip
        // or tour (airport transfers, outings) have no time unit: plain price, instead of "per day"
        // (a 300 MAD transfer was described as 300 MAD per day).
        ...(unitCode && {
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: price.toFixed(2),
            priceCurrency: attributes.currency || 'MAD',
            unitCode,
            referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode },
          },
        }),
        ...(seller && { seller }),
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
    ...(reviews.length > 0 && {
      review: reviews.slice(0, 10).map((review) => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: review.name || 'Guest' },
        ...(review.created_at && { datePublished: review.created_at }),
        ...(review.message && { reviewBody: stripHtml(review.message) }),
        reviewRating: { '@type': 'Rating', ratingValue: Number(review.rating), bestRating: 5, worstRating: 1 },
      })),
    }),
  };

  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}/#breadcrumb`,
    itemListElement: [
      { name: 'Home', item: `${SITE_URL}/en` },
      { name: cityName, item: `${SITE_URL}/en/${city}` },
      ...(categoryPagePath ? [{ name: `${heading}`, item: `${SITE_URL}${categoryPagePath}` }] : []),
      { name: listingTitle, item: pageUrl },
    ].map((entry, index) => ({ '@type': 'ListItem', position: index + 1, ...entry })),
  };

  // FAQ only from the owner's own Q&A, which is shown on the page (qa.js).
  const faqs = ['a', 'b', 'c']
    .map((key) => ({ question: attributes[`question${key}`], answer: attributes[`answer${key}`] }))
    .filter((faq) => faq.question?.trim() && faq.answer?.trim())
    .map((faq) => ({
      '@type': 'Question',
      name: stripHtml(faq.question),
      acceptedAnswer: { '@type': 'Answer', text: stripHtml(faq.answer) },
    }));

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}/#webpage`,
        url: pageUrl,
        name: `${listingTitle} | RENTS.ma`,
        inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE_URL}/en/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        mainEntity: { '@id': `${pageUrl}/#product` },
      },
      product,
      breadcrumb,
      ...(faqs.length > 0 ? [{ '@type': 'FAQPage', '@id': `${pageUrl}/#faq`, mainEntity: faqs }] : []),
    ],
  };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="listing-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      {/* The visible title (H1) is rendered by ListingView */}
      <ListingView params={params} listingData={listingData} />
    </MainLayout>
  );
}

ListingPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};
