const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Define your API endpoint and base URL for images.
const API_URL = "https://rentapi.rents.ma/api/v2";
const IMAGE_BASE_URL = "https://rents.fra1.cdn.digitaloceanspaces.com/storage/listingsmall/";

/**
 * Generates a simple description from listing attributes.
 * @param {Object} listing - The listing attributes.
 * @returns {string} - The description text.
 */
function generateDescription({ category, city, title, type,  }) {
  return `${title}, ${category} in ${city} morocco`;
}

async function generateListingRSS() {
  try {
    // Fetch data from the API endpoint.
    const response = await axios.get(`${API_URL}/cancelleds`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    // Extract the listings from the response (assuming a JSON:API structure).
    const listings = response.data.listings || [];

    // Map each listing to an RSS <item> element.
    const rssItems = listings
      .map((listing) => {
        // Destructure the needed attributes.
        const {
          title,
          url,
          created_at,
          picture,
          category,
          city,

          type,

        } = listing.attributes;

        // Build the full image URL if a picture is provided.
        const imageUrl = picture ? `${IMAGE_BASE_URL}${picture}` : '';
        const description = generateDescription({ category, city, title, type });

        // Determine the link based on the category.
        let link = '';
        if (category === 'activities') {
          link = `https://rents.ma/en/activities/${city}/${type}/${url}`;
        } else if (category === 'services') {
          link = `https://rents.ma/en/services/${city}/${type}/${url}`;
        } else if (category === 'restaurants') {
          link = `https://rents.ma/en/restaurants/${city}/${type}/${url}`;
        } else if (category === 'tours') {
          link = `https://rents.ma/en/tours/${city}/${type}/${url}`;
        } else {
          link = `https://rents.ma/en/${city}/${category}/${category}-for-rent/${url}`;
        }

        return `
  <item>
    <title><![CDATA[${title}]]></title>
    <link>${link}</link>
    <description><![CDATA[${description}]]></description>
    <pubDate>${new Date(created_at).toUTCString()}</pubDate>
    <guid>${link}</guid>
    ${imageUrl ? `<enclosure url="${imageUrl}" type="image/jpeg" />` : ''}
  </item>`;
      })
      .join('');

    // Construct the full RSS feed XML.
    const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>Rents.ma Listings</title>
    <link>https://rents.ma/</link>
    <description>Latest listings from Rents.ma</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <image>
      <url>https://rents.ma/favicon/android-chrome-512x512.png</url>
      <title>Rents.ma Listings</title>
      <link>https://rents.ma/</link>
    </image>
    ${rssItems}
  </channel>
</rss>`;

    // Ensure the directory public/listing exists.
    const dirPath = path.join(process.cwd(), 'public', 'listing');
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    // Write the RSS feed to public/listing/rss.xml.
    const filePath = path.join(dirPath, 'rss.xml');
    fs.writeFileSync(filePath, rssFeed);
    console.log('Listing RSS feed generated successfully at public/listing/rss.xml');
  } catch (error) {
    console.error('Error generating listing RSS feed:', error);
    process.exit(1);
  }
}

generateListingRSS();
