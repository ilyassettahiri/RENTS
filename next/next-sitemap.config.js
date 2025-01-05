const axios = require('axios');

/** @type {import('next-sitemap').IConfig} */
const config = {
  siteUrl: 'https://www.rents.ma', // Your domain
  generateRobotsTxt: true, // Generate robots.txt alongside the sitemap
  sitemapSize: 7000, // Split sitemap if it exceeds this number of entries
  exclude: [
    '/en/dashboard/*',
    '/fr/dashboard/*',
    '/ar/dashboard/*',
    '/en/auth/*',
    '/fr/auth/*',
    '/ar/auth/*',
    '/en/checkout/*',
    '/fr/checkout/*',
    '/ar/checkout/*',
    '/en/thank-you/*',
    '/fr/thank-you/*',
    '/ar/thank-you/*',
  ],
  alternateRefs: [
    { hrefLang: 'en', href: 'https://www.rents.ma/en' },
    { hrefLang: 'fr', href: 'https://www.rents.ma/fr' },
    { hrefLang: 'ar', href: 'https://www.rents.ma/ar' },
  ],

  additionalPaths: async (config) => {
    try {

      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const listingEndpoint = `${API_URL}/cancelleds`;


      const response = await axios.get(listingEndpoint, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      });

      const { listings, stores, articles } = response.data;

      const languages = ['en', 'fr', 'ar'];

      // Map paths dynamically
      const dynamicPaths = [
        // Listings
        ...listings.flatMap((listing) =>
          languages.flatMap((lang) => {

            const categoryForRent = `${listing.attributes.category}-for-rent`;

            const paths = [
              {
                loc: `/${lang}/${listing.attributes.city}`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },
              {
                loc: `/${lang}/${listing.attributes.city}/${listing.attributes.category}`,
                changefreq: 'daily',
                priority: 0.7,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },

              {
                loc: `/${lang}/${listing.attributes.city}/${listing.attributes.category}/${categoryForRent}`,
                changefreq: 'daily',
                priority: 0.7,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },

              {
                loc: `/${lang}/all-cities`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },

              {
                loc: `/${lang}/all-cities/${listing.attributes.category}`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },

              {
                loc: `/${lang}/all-cities/${listing.attributes.category}/${categoryForRent}`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },





              {
                loc: `/${lang}/jobs/${listing.attributes.city}`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },
              {
                loc: `/${lang}/jobs/${listing.attributes.city}/${listing.attributes.type}`,
                changefreq: 'daily',
                priority: 0.7,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },



              {
                loc: `/${lang}/jobs/all-cities`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },

              {
                loc: `/${lang}/jobs/all-cities/${listing.attributes.type}`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },









              {
                loc: `/${lang}/restaurants/${listing.attributes.city}`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },
              {
                loc: `/${lang}/restaurants/${listing.attributes.city}/${listing.attributes.type}`,
                changefreq: 'daily',
                priority: 0.7,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },



              {
                loc: `/${lang}/restaurants/all-cities`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },

              {
                loc: `/${lang}/restaurants/all-cities/${listing.attributes.type}`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },





              {
                loc: `/${lang}/services/${listing.attributes.city}`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },
              {
                loc: `/${lang}/services/${listing.attributes.city}/${listing.attributes.type}`,
                changefreq: 'daily',
                priority: 0.7,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },



              {
                loc: `/${lang}/services/all-cities`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },

              {
                loc: `/${lang}/services/all-cities/${listing.attributes.type}`,
                changefreq: 'daily',
                priority: 0.8,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              },






            ];


            if (listing.attributes.category === 'jobs') {
              paths.push({
                loc: `/${lang}/jobs/${listing.attributes.city}/${listing.attributes.type}/${listing.attributes.url}`,
                changefreq: 'daily',
                priority: 0.7,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              });
            } else if (listing.attributes.category === 'services') {
              paths.push({
                loc: `/${lang}/services/${listing.attributes.city}/${listing.attributes.type}/${listing.attributes.url}`,
                changefreq: 'daily',
                priority: 0.7,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              });
            } else if (listing.attributes.category === 'restaurants') {
              paths.push({
                  loc: `/${lang}/restaurants/${listing.attributes.city}/${listing.attributes.type}/${listing.attributes.url}`,
                  changefreq: 'daily',
                  priority: 0.7,
                  lastmod: listing.attributes.updated_at || new Date().toISOString(),
              });
            } else {
              paths.push({
                loc: `/${lang}/${listing.attributes.city}/${listing.attributes.category}/${categoryForRent}/${listing.attributes.url}`,
                changefreq: 'daily',
                priority: 0.7,
                lastmod: listing.attributes.updated_at || new Date().toISOString(),
              });
            }

            return paths;

          })
        ),
        // Stores
        ...stores.flatMap((store) =>
          languages.map((lang) => ({
            loc: `/${lang}/store/${store.attributes.url}`,
            changefreq: 'daily',
            priority: 0.7,
            lastmod: store.attributes.updated_at || new Date().toISOString(),
          }))
        ),
        // Articles
        ...articles.flatMap((article) =>
          languages.map((lang) => ({
            loc: `/${lang}/post/${article.attributes.url}`,
            changefreq: 'daily',
            priority: 0.7,
            lastmod: article.attributes.updated_at || new Date().toISOString(),
          }))
        ),
      ];

      const staticPaths = [
        // English static paths
        { loc: '/en/about', changefreq: 'weekly', priority: 0.6 },
        { loc: '/en/blog', changefreq: 'weekly', priority: 0.6 },
        { loc: '/en/contact-us', changefreq: 'weekly', priority: 0.6 },
        { loc: '/en/faqs', changefreq: 'weekly', priority: 0.6 },
        { loc: '/en/privacy-policy', changefreq: 'weekly', priority: 0.6 },
        { loc: '/en/stores', changefreq: 'weekly', priority: 0.6 },
        { loc: '/en/terms-of-service', changefreq: 'weekly', priority: 0.6 },
        { loc: '/en', changefreq: 'weekly', priority: 0.6 },

        // French static paths
        { loc: '/fr/about', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/blog', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/contact-us', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/faqs', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/privacy-policy', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/stores', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/terms-of-service', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr', changefreq: 'weekly', priority: 0.6 },

        // Arabic static paths
        { loc: '/ar/about', changefreq: 'weekly', priority: 0.6 },
        { loc: '/ar/blog', changefreq: 'weekly', priority: 0.6 },
        { loc: '/ar/contact-us', changefreq: 'weekly', priority: 0.6 },
        { loc: '/ar/faqs', changefreq: 'weekly', priority: 0.6 },
        { loc: '/ar/privacy-policy', changefreq: 'weekly', priority: 0.6 },
        { loc: '/ar/stores', changefreq: 'weekly', priority: 0.6 },
        { loc: '/ar/terms-of-service', changefreq: 'weekly', priority: 0.6 },
        { loc: '/ar', changefreq: 'weekly', priority: 0.6 },

        // Homepage (default)
        { loc: '/', changefreq: 'weekly', priority: 0.6 },
      ];


      return [...dynamicPaths, ...staticPaths];
    } catch (error) {
      console.error('Error fetching listings, stores, and articles:', error);
      return [];
    }
  },
};

module.exports = config; // Use CommonJS export
