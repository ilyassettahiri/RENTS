import PropTypes from 'prop-types';
import { notFound } from 'next/navigation';

import { SITE_URL, toJsonLd, inCityFr, stripHtml, formatLabelFr, fetchApiOrThrow, listingImageUrl, listingLargeImageUrl, metaDescription, frenchSnippet, frenchTitle, shareImageUrl, canonicalSlug, citySlug, offerValidUntil } from 'src/utils/listing-seo';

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
  // The listing's real city, also when the address has another one (/fr/activities/xyz/<url>):
  // canonical and links point to the real address. (This page used to redirect, but Next.js
  // served that redirect from its cache without the address to go to.)
  const city = citySlug(attributes.city) || params.city;
  const activityTitle = attributes.title?.trim() || `Activité ${inCityFr(city)}`;
  const title = frenchTitle(attributes.title, `Activité ${inCityFr(city)}`);
  // French snippet unless the seller wrote in French (it showed the English text)
  const description = frenchSnippet({ attributes, lead: `Activité ${inCityFr(city)}` });
  const image = shareImageUrl(attributes) || FALLBACK_IMAGE;
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/fr/activities/${city}/${slug}`;
  const enUrl = `${SITE_URL}/en/activities/${city}/${slug}`;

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
        en: enUrl,
        fr: pageUrl,
        'x-default': enUrl,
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
  // The listing's real city, also when the address has another one (/fr/activities/xyz/<url>):
  // canonical and links point to the real address. (This page used to redirect, but Next.js
  // served that redirect from its cache without the address to go to.)
  const city = citySlug(attributes.city) || params.city;

  const cityName = formatLabelFr(city);
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/fr/activities/${city}/${slug}`;
  const activityTitle = attributes.title?.trim() || `Activité ${inCityFr(city)}`;
  const description = getDescription(attributes, `Activité ${inCityFr(city)}, Maroc.`);

  // First: the small cover photo (attributes.picture). Then the full-size gallery photos.
  const images = [
    listingImageUrl(attributes.picture),
    ...(attributes.images || []).map((img) => listingLargeImageUrl(img?.picture)),
  ].filter(Boolean);

  const seller = attributes.seller?.name
    ? {
        '@type': 'Organization',
        name: attributes.seller.name,
        ...(attributes.seller.url && { url: `${SITE_URL}/fr/store/${attributes.seller.url}` }),
      }
    : undefined;

  // Ratings only when there are real reviews.
  const reviews = (attributes.reviewslistings || []).filter((review) => review?.rating);
  const ratingValue = Number(attributes.average_rating);
  const reviewCount = Number(attributes.total_reviews) || reviews.length;
  const price = Number(attributes.price);

  // Activities are bookable experiences, not dated events: Product + Offer.
  const product = {
    '@type': 'Product',
    '@id': `${pageUrl}/#product`,
    name: activityTitle,
    description,
    url: pageUrl,
    // Prefixed like listing SKUs (motorcycles-7) so ids stay unique across page types.
    sku: `activities-${activityData.data.id ?? attributes.id}`,
    category: 'Activité',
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
        author: { '@type': 'Person', name: review.name || 'Client' },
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
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        mainEntity: { '@id': `${pageUrl}/#product` },
      },
      product,
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: 'Activités', item: `${SITE_URL}/fr/activities` },
          { '@type': 'ListItem', position: 3, name: cityName, item: `${SITE_URL}/fr/activities/${city}` },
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
