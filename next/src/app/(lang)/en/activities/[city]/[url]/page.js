import PropTypes from 'prop-types';
import { notFound } from 'next/navigation';

import { SITE_URL, toJsonLd, stripHtml, formatLabel, fetchApiOrThrow, listingImageUrl, listingLargeImageUrl, metaDescription, shareImageUrl, canonicalSlug, citySlug, offerValidUntil, englishTitle } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import ActivitiePageView from 'src/sections/activitie-page/activitie-page-view';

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

async function getActivityData(url) {
  const { data } = await fetchApiOrThrow(`/activities/${url}`, undefined, 600);
  return data?.data ? data : null;
}

function getAttributes(activityData) {
  return activityData.data.attributes || activityData.data;
}

function getDescription(attributes, fallback) {
  const meta = attributes.meta_description?.trim();
  if (meta) return metaDescription(meta);
  const plain = metaDescription(attributes.description);
  return plain || fallback;
}

export async function generateMetadata({ params }) {
  const { url } = params;
  const activityData = await getActivityData(url);
  if (!activityData) return {};

  const attributes = getAttributes(activityData);
  // The listing's real city, also when the address has another one (/en/activities/xyz/<url>):
  // canonical and links point to the real address. (This page used to redirect, but Next.js
  // served that redirect from its cache without the address to go to.)
  const city = citySlug(attributes.city) || params.city;
  const cityName = formatLabel(city);
  const activityTitle = attributes.title?.trim() || `Activity in ${cityName}`;
  const title = englishTitle(activityTitle, `Activity in ${cityName}`);
  const description = getDescription(
    attributes,
    `Book this activity in ${cityName}, Morocco with a verified local partner on RENTS.ma.`
  );
  const image = shareImageUrl(attributes) || FALLBACK_IMAGE;
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/en/activities/${city}/${slug}`;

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
      images: [{ url: image, alt: activityTitle }],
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
        fr: `${SITE_URL}/fr/activities/${city}/${slug}`,
        'x-default': pageUrl,
      },
    },
  };
}

export default async function ActivitiePage({ params }) {
  const { url } = params;
  const activityData = await getActivityData(url);

  if (!activityData) {
    notFound();
  }

  const attributes = getAttributes(activityData);
  // The listing's real city, also when the address has another one (/en/activities/xyz/<url>):
  // canonical and links point to the real address. (This page used to redirect, but Next.js
  // served that redirect from its cache without the address to go to.)
  const city = citySlug(attributes.city) || params.city;

  const cityName = formatLabel(city);
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/en/activities/${city}/${slug}`;
  const activityTitle = attributes.title?.trim() || `Activity in ${cityName}`;
  const description = getDescription(attributes, `Activity in ${cityName}, Morocco.`);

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

  // Activities are bookable experiences, not dated events, so they use Product + Offer
  // (the old "Event" schema had a fake start date and an end date of 31/12/2026).
  const product = {
    '@type': 'Product',
    '@id': `${pageUrl}/#product`,
    name: activityTitle,
    description,
    url: pageUrl,
    // Prefixed like listing SKUs (motorcycles-7) so ids stay unique across page types.
    sku: `activities-${activityData.data.id ?? attributes.id}`,
    category: 'Activity',
    image: images.length ? images : [FALLBACK_IMAGE],
    ...(price > 0 && {
      offers: {
        '@type': 'Offer',
        url: pageUrl,
        price: price.toFixed(2),
        priceCurrency: attributes.currency || 'MAD',
        priceValidUntil: offerValidUntil(),
        availability: 'https://schema.org/InStock',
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

  // FAQ only from the owner's own Q&A, which is shown on the page.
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
        name: `${activityTitle} | RENTS.ma`,
        inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE_URL}/en/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        mainEntity: { '@id': `${pageUrl}/#product` },
      },
      product,
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
          { '@type': 'ListItem', position: 2, name: 'Activities', item: `${SITE_URL}/en/activities` },
          { '@type': 'ListItem', position: 3, name: cityName, item: `${SITE_URL}/en/activities/${city}` },
          { '@type': 'ListItem', position: 4, name: activityTitle, item: pageUrl },
        ],
      },
      ...(faqs.length > 0 ? [{ '@type': 'FAQPage', '@id': `${pageUrl}/#faq`, mainEntity: faqs }] : []),
    ],
  };

  // The photo gallery (ListingImage) needs params.category; the route has no [category] segment.
  const viewParams = { ...params, category: 'activities' };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="activity-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      {/* The visible title (H1) is rendered by the view (ListingHeader) */}
      <ActivitiePageView params={viewParams} serviceData={activityData} />
    </MainLayout>
  );
}

ActivitiePage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
