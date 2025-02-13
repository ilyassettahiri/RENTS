const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Use the API URL directly. (Make sure this is the correct endpoint for your articles.)
const API_URL = "https://rentapi.rents.ma/api/v2";
// Use your image base URL (adjust if necessary)
const IMAGE_BASE_URL = "https://rents.fra1.cdn.digitaloceanspaces.com/storage";

/**
 * Removes HTML tags from a string.
 * @param {string} html - The HTML string.
 * @returns {string} - The plain text.
 */
function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, '');
}

/**
 * Returns an excerpt containing the first N words.
 * @param {string} text - The plain text.
 * @param {number} wordLimit - Maximum number of words.
 * @returns {string} - The truncated text with an ellipsis if truncated.
 */
function getExcerpt(text, wordLimit = 300) {
  const words = text.split(/\s+/);
  if (words.length <= wordLimit) return text;
  return words.slice(0, wordLimit).join(' ') + '...';
}

async function generateRSS() {
  try {
    // Call the API directly using the hardcoded API_URL.
    const response = await axios.get(`${API_URL}/cancelleds`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    // Assume your API response returns an object with an "articles" array.
    const articles = response.data.articles || [];

    // Map each article to an RSS <item> element.
    const rssItems = articles
      .map((article) => {
        const { title, url, created_at, image, content } = article.attributes;

        // Build the full image URL using the IMAGE_BASE_URL.
        const imageUrl = `${IMAGE_BASE_URL}${image}`;
        // Remove HTML tags from the content and create an excerpt (first 300 words).
        const plainContent = stripHtmlTags(content);
        const description = getExcerpt(plainContent, 300);

        return `
  <item>
    <title><![CDATA[${title}]]></title>
    <link>https://rents.ma/post/${url}</link>
    <description><![CDATA[${description}]]></description>
    <pubDate>${new Date(created_at).toUTCString()}</pubDate>
    <guid>https://rents.ma/post/${url}</guid>
    <enclosure url="${imageUrl}" type="image/jpeg" />
  </item>`;
      })
      .join('');

    // Construct the full RSS feed XML.
    const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>Rents.ma Articles</title>
    <link>https://rents.ma/</link>
    <description>Latest articles from Rents.ma</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <image>
      <url>https://rents.ma/favicon/android-chrome-512x512.png</url>
      <title>Rents.ma Articles</title>
      <link>https://rents.ma/</link>
    </image>
    ${rssItems}
  </channel>
</rss>`;

    // Write the generated RSS feed to the public folder.
    const filePath = path.join(process.cwd(), 'public', 'rss.xml');
    fs.writeFileSync(filePath, rssFeed);
    console.log('RSS feed generated successfully at public/rss.xml');
  } catch (error) {
    console.error('Error generating RSS feed:', error);
    process.exit(1);
  }
}

generateRSS();
