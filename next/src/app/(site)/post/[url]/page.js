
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
  let listingTitle = `${url} - Blog Post | Rents.ma`; // Default title
  let listingDescription = `Read the blog post "${url}" on Rents.ma. Explore insights, tips, and information related to rentals in Morocco.`;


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
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription; // First 300 characters

    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${listingData?.data?.article?.attributes?.thumb || '/favicon/android-chrome-512x512.png'}`;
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
          url: listingPicture, // Replace with a blog-specific or generic image
          width: 1200,
          height: 630,
          alt: `${listingTitle}  - Blog Post | Rents.ma`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | Rents.ma`,
      description: listingDescription,

      image: listingPicture, // Replace with a blog-specific or generic image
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

    // Generate JSON-LD schema for the article
    const article = articleData?.data?.article;
    const attributes = article?.attributes || {};
    const headline = attributes.title || '';
    const image = `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${
      attributes.thumb || '/favicon/android-chrome-512x512.png'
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
          "name": author.name || '',
          // You can include an author URL if available:
          "url": author.profileUrl || ''
        }
      ]
    };



  return (
      <>


        <Script
          id="article-json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(articleSchema),
          }}
        />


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
