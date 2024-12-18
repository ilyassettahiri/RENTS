
import axios from 'axios';

import Script from 'next/script';

import ArticleView from 'src/sections/blog/article-view';

import PropTypes from 'prop-types';


function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}

export async function generateMetadata({ params }) {
  const { url } = params;


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/article/${params.url}`;
  let listingPicture = '/favicon/android-chrome-512x512.png'; // Default image
  let listingTitle = `${url} - Blog Post | RENTS.ma`; // Default title
  let listingDescription = `Read the blog post "${url}" on RENTS.ma. Explore insights, tips, and information related to rentals in Morocco.`;


  try {
    // Fetch the listing data
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    const listingData = response.data;
    listingTitle = listingData?.data?.article?.attributes?.title || listingTitle;
    const rawDescription = listingData?.data?.article?.attributes?.content || '';
    const plainDescription = stripHtmlTags(rawDescription); // Remove HTML tags
    listingDescription = plainDescription.substring(0, 300).trim() || listingDescription; // First 300 characters

    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${listingData?.data?.article?.attributes?.thumb || '/favicon/android-chrome-512x512.png'}`;
  } catch (error) {
    console.error('Error fetching listing data for metadata:', error);
  }




  return {

    title: `${listingTitle} | RENTS.ma`,
    description: listingDescription,
    keywords: `Blog ${url}, Article RENTS.ma, Locations au Maroc, Conseils de location, Article ${url}`,
    openGraph: {
      type: 'article',
      locale: 'fr_FR',
      url: `https://rents.ma/fr/post/${url}`,

      title: `${listingTitle} | RENTS.ma`,
      description: listingDescription,
      images: [
        {
          url: listingPicture, // Remplacez par une image spécifique ou générique du blog
          width: 1200,
          height: 630,
          alt: `${url} - Article de Blog | RENTS.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | RENTS.ma`,
      description: listingDescription,
      image: listingPicture, // Remplacez par une image spécifique ou générique du blog
    },
    alternates: {
      canonical: `https://rents.ma/fr/post/${url}`,
      languages: {
        en: `https://rents.ma/en/post/${url}`,
        ar: `https://rents.ma/ar/post/${url}`,
        fr: `https://rents.ma/fr/post/${url}`,
      },
    },
  };
}





export default async function ArticlePage({ params }) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const articleEndpoint = `${API_URL}/article/${params.url}`;
  const { url } = params;

  try {
    // Fetch article data server-side
    const response = await axios.get(articleEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    const articleData = response.data;

    return (
      <>
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="article-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: `${articleData.title || url}`,
              author: {
                "@type": "Person",
                name: articleData.author || 'RENTS.ma',
              },
              datePublished: articleData.publishedAt || new Date().toISOString(),
              url: `https://rents.ma/fr/post/${url}`,
              description: articleData.description || `Lisez l'article de blog "${url}" sur RENTS.ma.`,
            }),
          }}
        />
        {/* Render Article Content */}
        <ArticleView params={params} articleData={articleData} />
      </>
    );



  } catch (error) {
    console.error('Error fetching article data:', error);

    // Pass null to ArticleView in case of an error
    return <ArticleView params={params} articleData={null} />;
  }
}

ArticlePage.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
};
