import { SITE_URL, toJsonLd, stripHtml } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';
import { DEFAULT_HELP_FAQS_FR } from 'src/utils/default-help-faqs';

import FaqsView from 'src/sections/faqs/faqs-view';

// ----------------------------------------------------------------------
// French help centre. The English one stays at /faqs (no /en prefix). The FAQs entered in the
// admin are in English, so this page always uses the built-in French answers.

const PAGE_URL = `${SITE_URL}/fr/faqs`;
const EN_URL = `${SITE_URL}/faqs`;
const TITLE = 'FAQ – Location de scooters, voitures et matériel de surf au Maroc | RENTS.ma';
const DESCRIPTION =
  'Réponses sur la location de scooters, voitures et matériel de surf sur RENTS.ma : réservation, livraison, paiement au loueur, caution, documents et annulation.';
const SHARE_IMAGE = 'https://cdn.rents.ma/front/categoriescover/motorcycles.jpg';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'fr_FR',
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: SHARE_IMAGE, alt: 'FAQ RENTS.ma' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  alternates: {
    canonical: PAGE_URL,
    languages: { en: EN_URL, fr: PAGE_URL, 'x-default': EN_URL },
  },
};

export default function FaqsPageFr() {
  const faqData = DEFAULT_HELP_FAQS_FR;

  const faqItems = faqData.faqs.map((faq) => ({
    '@type': 'Question',
    name: stripHtml(faq.attributes.question),
    acceptedAnswer: { '@type': 'Answer', text: stripHtml(faq.attributes.answer) },
  }));

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'FAQPage',
        '@id': `${PAGE_URL}/#webpage`,
        url: PAGE_URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        breadcrumb: { '@id': `${PAGE_URL}/#breadcrumb` },
        mainEntity: faqItems,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: 'FAQ', item: PAGE_URL },
        ],
      },
    ],
  };

  return (
    <MainLayout>
      <script
        type="application/ld+json"
        id="faqs-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />
      <FaqsView faqData={faqData} lang="fr" />
    </MainLayout>
  );
}
