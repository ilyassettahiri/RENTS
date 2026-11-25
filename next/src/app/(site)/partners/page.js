import { SITE_URL, toJsonLd } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import PartnersView from 'src/sections/partners/partners-view';
import { partnersStrings } from 'src/sections/partners/partners-strings';

// ----------------------------------------------------------------------
// "Become a partner" page for rental companies (English at /partners, French at /fr/partners).

const s = partnersStrings('en');
const PAGE_URL = `${SITE_URL}/partners`;
const EN_URL = `${SITE_URL}/partners`;
const FR_URL = `${SITE_URL}/fr/partners`;
const SHARE_IMAGE = 'https://cdn.rents.ma/front/categoriescover/motorcycles.jpg';

export const metadata = {
  title: s.metaTitle,
  description: s.metaDescription,
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'en_US',
    url: PAGE_URL,
    title: s.metaTitle,
    description: s.metaDescription,
    images: [{ url: SHARE_IMAGE, alt: s.metaTitle }],
  },
  twitter: {
    card: 'summary_large_image',
    title: s.metaTitle,
    description: s.metaDescription,
    images: [SHARE_IMAGE],
  },
  alternates: {
    canonical: PAGE_URL,
    languages: { en: EN_URL, fr: FR_URL, 'x-default': EN_URL },
  },
};

export default function PartnersPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${PAGE_URL}/#webpage`,
        url: PAGE_URL,
        name: s.metaTitle,
        description: s.metaDescription,
        inLanguage: 'en',
        isPartOf: { '@id': `${SITE_URL}/en/#website` },
        breadcrumb: { '@id': `${PAGE_URL}/#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
          { '@type': 'ListItem', position: 2, name: s.breadcrumb, item: PAGE_URL },
        ],
      },
    ],
  };

  return (
    <MainLayout>
      <script
        type="application/ld+json"
        id="partners-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />
      <PartnersView lang="en" />
    </MainLayout>
  );
}
