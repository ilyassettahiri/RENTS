import MainLayout from 'src/layouts/main';

import Script from 'next/script';
import ArticleView from 'src/sections/blog/article-view';
import PropTypes from 'prop-types';

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}

// --- Dynamic Metadata Generation ---
export async function generateMetadata({ params }) {
  const { url } = params;
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/article/${url}`;

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `${url} - Blog Post | Rents.ma`;
  let listingDescription = `Read the blog post "${url}" on Rents.ma. Explore insights, tips, and information related to rentals in Morocco.`;

  try {
    // Next.js de-duplicates native fetch calls automatically
    const response = await fetch(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      next: { revalidate: 2592000 }, // Cache metadata for 1 month
    });

    if (response.ok) {
      const listingData = await response.json();
      listingTitle = listingData?.data?.article?.attributes?.title || listingTitle;
      const rawDescription = listingData?.data?.article?.attributes?.content || '';
      const plainDescription = stripHtmlTags(rawDescription);
      listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;
      listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${listingData?.data?.article?.attributes?.thumb || '/android-chrome-512x512.png'}`;
    }
  } catch (error) {
    console.error('Error fetching listing data for metadata:', error);
  }

  return {
    title: `${listingTitle} | Rents.ma`,
    description: listingDescription,
    openGraph: {
      type: 'article',
      locale: 'en_US',
      url: `https://rents.ma/post/${url}`,
      title: `${listingTitle} | Rents.ma`,
      description: listingDescription,
      images: [
        {
          url: listingPicture,
          width: 1200,
          height: 630,
          alt: `${listingTitle} - Blog Post | Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${listingTitle} | Rents.ma`,
      description: listingDescription,
      image: listingPicture,
    },
    alternates: {
      canonical: `https://rents.ma/post/${url}`,
      languages: {
        en: `https://rents.ma/en/post/${url}`,
        fr: `https://rents.ma/fr/post/${url}`,
      },
    },
  };
}

// --- Main Article Page Component ---
export default async function ArticlePage({ params }) {
  const { url } = params;
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const articleEndpoint = `${API_URL}/article/${url}`;

  try {
    // Use native fetch to leverage Next.js core ISR caching
    const response = await fetch(articleEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      next: { revalidate: 2592000 }, // ✅ Cache article views for 1 month
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch article data: ${response.statusText}`);
    }

    const articleData = await response.json();

    // Generate JSON-LD schema safely
    const article = articleData?.data?.article;
    const attributes = article?.attributes || {};
    const headline = attributes.title || '';
    const image = `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${
      attributes.thumb || '/android-chrome-512x512.png'
    }`;
    const datePublished = attributes.created_at;
    const dateModified = attributes.updated_at;
    const author = attributes.author || {};

    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      "url": `https://rents.ma/post/${url}`,
      "headline": headline,
      "image": [image],
      "datePublished": datePublished,
      "dateModified": dateModified,
      "author": [
        {
          "@type": "Person",
          "name": author.name || 'Rents.ma Editor',
          "url": author.profileUrl || ''
        }
      ]
    };

    return (
      <MainLayout>
        <Script
          id="article-json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(articleSchema),
          }}
        />
        <ArticleView params={params} articleData={articleData} />
      </MainLayout>
    );

  } catch (error) {
    console.error('Error fetching article data:', error);
    return <ArticleView params={params} articleData={null} />;
  }
}

ArticlePage.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
};
