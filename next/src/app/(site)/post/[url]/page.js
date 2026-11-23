import PropTypes from 'prop-types';
import { notFound } from 'next/navigation';

import { SITE_URL, toJsonLd, stripHtml, storeImageUrl, fetchApiOrThrow, metaDescription, canonicalSlug } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import ArticleView from 'src/sections/blog/article-view';

// ----------------------------------------------------------------------

const FALLBACK_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// Cached for 10 minutes, like the blog index and the rest of the site. It was 1 month: edits to a
// post, and new posts in the "Recent Posts" list, took up to 30 days to appear (the cache also
// survives rebuilds).
async function getArticleData(url) {
  const { data } = await fetchApiOrThrow(`/article/${url}`, null, 600);
  return data?.data?.article ? data : null;
}

function getDescription(attributes) {
  const meta = attributes.meta_description?.trim();
  if (meta) return meta;
  // Cut at a word with "…" (it was cut mid-word: "…Banana Point, Anchor Point, B")
  return metaDescription(attributes.content);
}

export async function generateMetadata({ params }) {
  const { url } = params;
  const articleData = await getArticleData(url);
  if (!articleData) return {};

  const attributes = articleData.data.article.attributes || {};
  const headline = attributes.title?.trim() || 'RENTS.ma Blog';
  const title = `${headline} | RENTS.ma Blog`;
  const description = getDescription(attributes) || 'Guides and tips for your trip to Morocco on the RENTS.ma blog.';
  // Article images use the same storage base as store images (NEXT_PUBLIC_IMAGE_BASE_URL).
  const image = storeImageUrl(attributes.thumb) || FALLBACK_IMAGE;
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/post/${slug}`;

  return {
    title,
    description,
    openGraph: {
      type: 'article',
      siteName: 'RENTS.ma',
      locale: 'en_US',
      url: pageUrl,
      title,
      description,
      images: [{ url: image, alt: headline }],
      ...(attributes.created_at && { publishedTime: attributes.created_at }),
      ...(attributes.updated_at && { modifiedTime: attributes.updated_at }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    // English only: the old hreflang pointed to /en/post/* and /fr/post/*, which don't exist.
    alternates: {
      canonical: pageUrl,
    },
  };
}

export default async function ArticlePage({ params }) {
  const { url } = params;
  const articleData = await getArticleData(url);

  // A missing article used to crash the page (500): ArticleView can't render without data.
  if (!articleData) {
    notFound();
  }

  const attributes = articleData.data.article.attributes || {};
  const slug = canonicalSlug(url, attributes.url);
  const pageUrl = `${SITE_URL}/post/${slug}`;
  const headline = attributes.title?.trim() || 'RENTS.ma Blog';
  const image = storeImageUrl(attributes.thumb) || FALLBACK_IMAGE;
  const authorName = attributes.author?.name?.trim();

  // A blog post, not a news article.
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${pageUrl}/#article`,
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        headline,
        description: getDescription(attributes) || undefined,
        image: [image],
        inLanguage: 'en-US',
        ...(attributes.created_at && { datePublished: attributes.created_at }),
        ...(attributes.updated_at && { dateModified: attributes.updated_at }),
        author: authorName ? { '@type': 'Person', name: authorName } : { '@id': `${SITE_URL}/#organization` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        isPartOf: { '@id': `${SITE_URL}/blog/#blog` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: headline, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <MainLayout>
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="article-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      {/* The visible H1 is the article title in PostHero */}
      <ArticleView params={params} articleData={articleData} />
    </MainLayout>
  );
}

ArticlePage.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
};
