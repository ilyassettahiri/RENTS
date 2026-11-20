import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { SITE_URL, toJsonLd, fetchApi } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import BlogView from 'src/sections/blog/blog-view';

// ----------------------------------------------------------------------

const PAGE_URL = `${SITE_URL}/blog`;
const TITLE = 'RENTS.ma Blog – Surf, Scooter & Travel Guides for Morocco';
const DESCRIPTION =
  'Guides and tips for your trip to Morocco: surf spots around Taghazout and Tamraght, renting a scooter or car, getting around and things to do.';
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
    images: [{ url: SHARE_IMAGE, alt: 'RENTS.ma Blog' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  // English only: the old hreflang pointed to /en/blog and /fr/blog, which don't exist.
  alternates: {
    canonical: PAGE_URL,
  },
};

async function getBlogsData() {
  // Same endpoint and shape as the browser's page 1 (articles, categories, total), so the view
  // can render the cards on the server instead of loading placeholders.
  const { data } = await fetchApi('/blogfetsh?include=1', null, 600);
  return data;
}

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Blog',
      '@id': `${PAGE_URL}/#blog`,
      url: PAGE_URL,
      name: 'RENTS.ma Blog',
      description: DESCRIPTION,
      inLanguage: 'en-US',
      isPartOf: { '@id': `${SITE_URL}/en/#website` },
      publisher: { '@id': `${SITE_URL}/#organization` },
      breadcrumb: { '@id': `${PAGE_URL}/#breadcrumb` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${PAGE_URL}/#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: PAGE_URL },
      ],
    },
  ],
};

export default async function BlogPage() {
  const blogData = await getBlogsData();

  return (
    <MainLayout>
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="blog-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      {/* The blog view has no title, so the page's visible H1 is rendered here */}
      <Container sx={{ pt: { xs: 4, md: 6 } }}>
        <Typography component="h1" variant="h3" sx={{ mb: 1 }}>
          RENTS.ma Blog
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 720 }}>
          Surf, scooter and travel guides for Taghazout, Tamraght, Agadir and the rest of Morocco.
        </Typography>
      </Container>

      <BlogView blogData={blogData} />
    </MainLayout>
  );
}
