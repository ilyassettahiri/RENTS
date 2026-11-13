import { SITE_URL, toJsonLd, fetchApi } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import AboutView from 'src/sections/about/about-view';

// ----------------------------------------------------------------------

const PAGE_URL = `${SITE_URL}/about`;
const TITLE = 'About RENTS.ma – Scooter, Car & Surf Rentals from Tamraght';
const DESCRIPTION =
  'RENTS.ma is a Moroccan rental marketplace based in Tamraght, connecting travellers with verified local partners for scooters with surf racks, cars, surf gear, storage and activities.';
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
    images: [{ url: SHARE_IMAGE, alt: 'About RENTS.ma' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  // English only: the old hreflang pointed to /en/about and /fr/about, which don't exist.
  alternates: {
    canonical: PAGE_URL,
  },
};

async function getAboutData() {
  const { data } = await fetchApi('/abouts', null, 86400);
  return data;
}

export default async function AboutPage() {
  const aboutData = await getAboutData();

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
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
          { '@type': 'ListItem', position: 2, name: 'About', item: PAGE_URL },
        ],
      },
    ],
  };

  return (
    <MainLayout>
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="about-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      {/* The visible H1 is the hero title in AboutView (about-hero.js) */}
      <AboutView aboutData={aboutData} />
    </MainLayout>
  );
}
