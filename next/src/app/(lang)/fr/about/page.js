import { SITE_URL, toJsonLd, fetchApi, getListedCategories } from 'src/utils/listing-seo';
import { getMarketplaceStats } from 'src/utils/home-data';

import MainLayout from 'src/layouts/main';

import AboutView from 'src/sections/about/about-view';

// ----------------------------------------------------------------------
// French About page. The English one stays at /about (no /en prefix).

const PAGE_URL = `${SITE_URL}/fr/about`;
const EN_URL = `${SITE_URL}/about`;
const TITLE = 'À propos de RENTS.ma – Location de scooters, voitures et surf à Tamraght';
const DESCRIPTION =
  'RENTS.ma est la marketplace de location de confiance pour les voyageurs au Maroc : scooters, voitures, matériel de surf et activités de sociétés immatriculées vérifiées par notre équipe, payés à la prise en charge.';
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
    images: [{ url: SHARE_IMAGE, alt: 'À propos de RENTS.ma' }],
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

async function getAboutData() {
  const { data } = await fetchApi('/abouts', null, 86400);
  return data;
}

export default async function AboutPageFr() {
  const [aboutData, listedCategories] = await Promise.all([getAboutData(), getListedCategories()]);
  const stats = await getMarketplaceStats(listedCategories);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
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
          { '@type': 'ListItem', position: 2, name: 'À propos', item: PAGE_URL },
        ],
      },
    ],
  };

  return (
    <MainLayout>
      <script
        type="application/ld+json"
        id="about-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />
      <AboutView aboutData={aboutData} stats={stats} lang="fr" />
    </MainLayout>
  );
}
