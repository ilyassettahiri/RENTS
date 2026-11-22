import { SITE_URL, toJsonLd, fetchApi, stripHtml } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';
import { DEFAULT_HELP_FAQS } from 'src/utils/default-help-faqs';

import FaqsView from 'src/sections/faqs/faqs-view';

// ----------------------------------------------------------------------

const PAGE_URL = `${SITE_URL}/faqs`;
const TITLE = 'FAQ – Renting Scooters, Cars & Surf Gear in Morocco | RENTS.ma';
const DESCRIPTION =
  'Answers about renting scooters, cars and surf gear on RENTS.ma: booking, delivery, payment on delivery, deposits, documents and cancellations.';
const SHARE_IMAGE = 'https://cdn.rents.ma/front/categoriescover/motorcycles.jpg';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'en_US',
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: SHARE_IMAGE, alt: 'RENTS.ma FAQ' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  // French version at /fr/faqs (there is no /en/faqs: English stays at /faqs).
  alternates: {
    canonical: PAGE_URL,
    languages: { en: PAGE_URL, fr: `${SITE_URL}/fr/faqs`, 'x-default': PAGE_URL },
  },
};

async function getFaqsData() {
  const { data } = await fetchApi('/faqs', null, 86400);
  return data;
}

export default async function FaqsPage() {
  const apiFaqData = await getFaqsData();
  // No FAQs entered in the admin yet: show the built-in answers instead of "No questions found".
  const faqData = apiFaqData?.faqs?.length ? apiFaqData : DEFAULT_HELP_FAQS;

  // Same questions and answers the page shows (faqs-content.js reads faq.attributes.question/answer).
  const faqItems = (faqData?.faqs || [])
    .map((faq) => ({ question: faq?.attributes?.question, answer: faq?.attributes?.answer }))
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
        '@type': faqItems.length > 0 ? 'FAQPage' : 'WebPage',
        '@id': `${PAGE_URL}/#webpage`,
        url: PAGE_URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE_URL}/en/#website` },
        breadcrumb: { '@id': `${PAGE_URL}/#breadcrumb` },
        ...(faqItems.length > 0 && { mainEntity: faqItems }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
          { '@type': 'ListItem', position: 2, name: 'FAQ', item: PAGE_URL },
        ],
      },
    ],
  };

  return (
    <MainLayout>
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="faqs-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      {/* The visible H1 is the hero title in FaqsView (faqs-hero.js) */}
      <FaqsView faqData={faqData} lang="en" />
    </MainLayout>
  );
}
