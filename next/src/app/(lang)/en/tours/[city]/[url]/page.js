import PropTypes from 'prop-types';
import { notFound } from 'next/navigation';

import { SITE_URL, toJsonLd, stripHtml, formatLabel, fetchApiOrThrow, listingImageUrl, listingLargeImageUrl, metaDescription, shareImageUrl, canonicalSlug, citySlug, offerValidUntil, englishTitle } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import TourPageView from 'src/sections/tour-page/tour-page-view';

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

async function getTourData(url) {
  const { data } = await fetchApiOrThrow(`/tours/${url}`, undefined, 600);
  return data?.data ? data : null;
}

function getAttributes(tourData) {
  return tourData.data.attributes || tourData.data;
}

function getDescription(attributes, fallback) {
  const meta = attributes.meta_description?.trim();
  if (meta) return metaDescription(meta);
  const plain = metaDescription(attributes.description);
  return plain || fallback;
}

export async function generateMetadata({ params }) {
  const { url } = params;
  const tourData = await getTourData(url);
  if (!tourData) return {};

  const attributes = getAttributes(tourData);
  // The listing's real city, also when the address has another one (/en/tours/xyz/<url>):
  // canonical and links point to the real address. (This page used to redirect, but Next.js
  // served that redirect from its cache without the address to go to.)
  const city = citySlug(attributes.city) || params.city;
  const cityName = formatLabel(city);
  const tourTitle = attributes.title?.trim() || `Tour from ${cityName}`;
  const title = englishTitle(tourTitle, `Tour from ${cityName}`);
  const description = getDescription(
    attributes,
    `Book this tour from ${cityName}, Morocco with a verified local partner on RENTS.ma.`
  );
  const image = shareImageUrl(attributes) || FALLBACK_IMAGE;
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/en/tours/${city}/${slug}`;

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
      images: [{ url: image, alt: tourTitle }],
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
        fr: `${SITE_URL}/fr/tours/${city}/${slug}`,
        'x-default': pageUrl,
      },
    },
  };
}

export default async function TourPage({ params }) {
  const { url } = params;
  const tourData = await getTourData(url);

  if (!tourData) {
    notFound();
  }

  const attributes = getAttributes(tourData);
  // The listing's real city, also when the address has another one (/en/tours/xyz/<url>):
  // canonical and links point to the real address. (This page used to redirect, but Next.js
  // served that redirect from its cache without the address to go to.)
  const city = citySlug(attributes.city) || params.city;

  const cityName = formatLabel(city);
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/en/tours/${city}/${slug}`;
  const tourTitle = attributes.title?.trim() || `Tour from ${cityName}`;
  const description = getDescription(attributes, `Tour from ${cityName}, Morocco.`);

  // First: the small cover photo (attributes.picture). Then the full-size gallery photos.
  const images = [
    listingImageUrl(attributes.picture),
    ...(attributes.images || []).map((img) => listingLargeImageUrl(img?.picture)),
  ].filter(Boolean);

  // The partner who runs the tour.
  const provider = attributes.seller?.name
    ? {
        '@type': 'Organization',
        name: attributes.seller.name,
        ...(attributes.seller.url && { url: `${SITE_URL}/en/store/${attributes.seller.url}` }),
      }
    : undefined;

  const price = Number(attributes.price);

  // TouristTrip is the schema type for tours. No invented itinerary:
  // the old one listed a single fake stop ("Guided Tour in <city>").
  const tour = {
    '@type': 'TouristTrip',
    '@id': `${pageUrl}/#tour`,
    name: tourTitle,
    description,
    url: pageUrl,
    image: images.length ? images : [FALLBACK_IMAGE],
    ...(attributes.type && { touristType: attributes.type }),
    ...(provider && { provider }),
    ...(price > 0 && {
      offers: {
        '@type': 'Offer',
        url: pageUrl,
        price: price.toFixed(2),
        priceCurrency: attributes.currency || 'MAD',
        priceValidUntil: offerValidUntil(),
        availability: 'https://schema.org/InStock',
      },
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
        name: `${tourTitle} | RENTS.ma`,
        inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE_URL}/en/#website` },
        breadcrumb: { '@id': `${pageUrl}/#breadcrumb` },
        mainEntity: { '@id': `${pageUrl}/#tour` },
      },
      tour,
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
          { '@type': 'ListItem', position: 2, name: 'Tours', item: `${SITE_URL}/en/tours` },
          { '@type': 'ListItem', position: 3, name: cityName, item: `${SITE_URL}/en/tours/${city}` },
          { '@type': 'ListItem', position: 4, name: tourTitle, item: pageUrl },
        ],
      },
      ...(faqs.length > 0 ? [{ '@type': 'FAQPage', '@id': `${pageUrl}/#faq`, mainEntity: faqs }] : []),
    ],
  };

  // The photo gallery (ListingImage) needs params.category; the route has no [category] segment.
  const viewParams = { ...params, category: 'tours' };

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="tour-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      {/* The visible title (H1) is rendered by the view (ListingHeader) */}
      <TourPageView params={viewParams} serviceData={tourData} />
    </MainLayout>
  );
}

TourPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
