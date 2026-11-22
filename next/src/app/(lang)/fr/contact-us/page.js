import { SITE_URL, toJsonLd } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import ContactView from 'src/sections/contact/contact-view';

// ----------------------------------------------------------------------
// French contact page. The English one stays at /contact-us (no /en prefix).

const PAGE_URL = `${SITE_URL}/fr/contact-us`;
const EN_URL = `${SITE_URL}/contact-us`;
const TITLE = 'Contacter RENTS.ma – Assistance location à Tamraght, Maroc';
const DESCRIPTION =
  "Contactez RENTS.ma pour la location de scooters, voitures et matériel de surf, une réservation ou pour devenir partenaire. Basés à Tamraght, Agadir. Téléphone, WhatsApp et e-mail.";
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
    images: [{ url: SHARE_IMAGE, alt: 'Contacter RENTS.ma' }],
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

// Contact details come from the shared Organization in the layout (one source of truth).
const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ContactPage',
      '@id': `${PAGE_URL}/#webpage`,
      url: PAGE_URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${SITE_URL}/fr/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      breadcrumb: { '@id': `${PAGE_URL}/#breadcrumb` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${PAGE_URL}/#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
        { '@type': 'ListItem', position: 2, name: 'Contact', item: PAGE_URL },
      ],
    },
  ],
};

export default function ContactPageFr() {
  return (
    <MainLayout>
      <script
        type="application/ld+json"
        id="contact-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />
      <ContactView lang="fr" />
    </MainLayout>
  );
}
