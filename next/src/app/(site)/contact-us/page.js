import { SITE_URL, toJsonLd } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import ContactView from 'src/sections/contact/contact-view';

// ----------------------------------------------------------------------

const PAGE_URL = `${SITE_URL}/contact-us`;
const TITLE = 'Contact RENTS.ma – Rentals Support in Tamraght, Morocco';
const DESCRIPTION =
  'Contact RENTS.ma for help with scooter, car and surf gear rentals, bookings or becoming a partner. Based in Tamraght, Agadir. Phone, WhatsApp and email.';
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
    images: [{ url: SHARE_IMAGE, alt: 'Contact RENTS.ma' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  // French version at /fr/contact-us (there is no /en/contact-us: English stays at /contact-us).
  alternates: {
    canonical: PAGE_URL,
    languages: { en: PAGE_URL, fr: `${SITE_URL}/fr/contact-us`, 'x-default': PAGE_URL },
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
      inLanguage: 'en-US',
      isPartOf: { '@id': `${SITE_URL}/en/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      breadcrumb: { '@id': `${PAGE_URL}/#breadcrumb` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${PAGE_URL}/#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
        { '@type': 'ListItem', position: 2, name: 'Contact', item: PAGE_URL },
      ],
    },
  ],
};

export default function ContactPage() {
  return (
    <MainLayout>
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="contact-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      {/* The visible H1 is the form title in ContactView (contact-form.js) */}
      <ContactView lang="en" />
    </MainLayout>
  );
}
