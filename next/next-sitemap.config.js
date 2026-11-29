const axios = require('axios');

// ----------------------------------------------------------------------
// Sitemap for rents.ma (generated after `next build` by the "postbuild" script).
//
// Only pages that Google can index are listed:
//   - main pages, hubs, and every listing / store / blog post page
//   - city, category and section pages ONLY when they have listings
//     (empty ones are "noindex" on the site, so listing them would waste Google's crawl)
//
// The rules below mirror the pages and src/utils/listing-seo.js. Keep them in sync.
// ----------------------------------------------------------------------

const SITE_URL = 'https://rents.ma';
const LANGS = ['en', 'fr'];

// API category (plural, used in listing URLs) -> category page slug (singular, "car-rentals").
const CATEGORY_PAGES = {
  motorcycles: 'motorcycle',
  scooters: 'scooter',
  cars: 'car',
  surf: 'surf',
  bicycles: 'bicycle',
  'airport-taxis': 'airport-taxi',
  transportation: 'transportation',
  boats: 'boat',
  villas: 'villa',
  apartments: 'apartment',
  riads: 'riad',
  caravans: 'caravan',
};

// Categories with their own section: /[lang]/services/[city]/[url], /[lang]/services/[city], /[lang]/services.
const SECTIONS = ['services', 'activities', 'tours'];

// Categories that have no detail page yet (no route), so they must not be listed.
const WITHOUT_PAGE = ['excursions'];

// Sitemaps must use encoded URLs: "location-de-scooter-à-agadir" -> "location-de-scooter-%C3%A0-agadir",
// the same form the pages use in their canonical link. Already-encoded parts are left as they are.
function encodePath(path) {
  try {
    return encodeURI(decodeURI(path));
  } catch (error) {
    return encodeURI(path);
  }
}

// Pages that exist in both languages get hreflang links to each other.
function withLanguages(rawPath, extra = {}) {
  const path = encodePath(rawPath);
  return LANGS.map((lang) => ({
    loc: `/${lang}${path}`,
    alternateRefs: [
      ...LANGS.map((alt) => ({ href: `${SITE_URL}/${alt}${path}`, hreflang: alt, hrefIsAbsolute: true })),
      { href: `${SITE_URL}/en${path}`, hreflang: 'x-default', hrefIsAbsolute: true },
    ],
    ...extra,
  }));
}

function lastmod(date) {
  const parsed = date ? new Date(date) : null;
  return parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : undefined;
}

// Newest date in a list (used as lastmod for city / category pages).
function newest(dates) {
  return dates.filter(Boolean).sort().pop();
}

/** @type {import('next-sitemap').IConfig} */
const config = {
  siteUrl: SITE_URL,
  generateRobotsTxt: false, // public/robots.txt is maintained by hand
  // No build-time date on pages without a real one (help centre, contact, about…): they showed
  // the time of the last deploy, so they "changed" at every build and Google learns to ignore
  // lastmod, including the real ones on listings, categories and stores.
  autoLastmod: false,
  sitemapSize: 7000,

  // Every route is dynamic, so pages come from additionalPaths below. This only keeps
  // private / utility routes out if Next.js ever reports them as static.
  exclude: [
    '/',
    '/*/auth/*',
    '/*/dashboard*',
    '/*/checkout*',
    '/*/thank-you*',
    '/coming-soon',
    '/maintenance',
    '/error/*',
    '/callback',
    '/verification',
    '/*/verification',
    // Partner terms: 404 until the blanks in src/sections/legal/partner-terms-content.js are
    // filled. Remove these three lines once the terms are published.
    '/partners/terms',
    '/fr/partners/terms',
    '/en/partners/terms',
    // Reported as static by Next.js but already listed by additionalPaths (with hreflang, and the
    // section hubs only when they have listings). The auto copies listed /en and /fr twice and kept
    // /en/tours and /fr/tours in the sitemap with no tour listed at all.
    '/en',
    '/fr',
    '/en/tours',
    '/fr/tours',
    '/en/activities',
    '/fr/activities',
    '/en/services',
    '/fr/services',
  ],

  additionalPaths: async () => {
    // Main pages. "/" is not listed: it points to /en as its canonical.
    const paths = [
      ...withLanguages('', { changefreq: 'daily', priority: 1.0 }),
      ...withLanguages('/stores', { changefreq: 'weekly', priority: 0.6 }),
      // English-only pages at the site root.
      ...['/blog'].map((loc) => ({
        loc,
        changefreq: loc === '/blog' ? 'weekly' : 'monthly',
        priority: loc === '/blog' ? 0.6 : 0.3,
      })),
      // Help centre, contact, about, partner and legal pages: /x (English) and /fr/x (French), linked to each other.
      ...['/faqs', '/contact-us', '/about', '/partners', '/privacy-policy', '/terms-of-service'].flatMap((page) =>
        [page, `/fr${page}`].map((loc) => ({
          loc,
          changefreq: 'monthly',
          priority: 0.3,
          alternateRefs: [
            { href: `${SITE_URL}${page}`, hreflang: 'en', hrefIsAbsolute: true },
            { href: `${SITE_URL}/fr${page}`, hreflang: 'fr', hrefIsAbsolute: true },
            { href: `${SITE_URL}${page}`, hreflang: 'x-default', hrefIsAbsolute: true },
          ],
        }))
      ),
    ];

    let data;
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL is undefined');

      // Lists every published listing, store and article (url, city, category, updated_at).
      const response = await axios.get(`${API_URL}/cancelleds`, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          // Same server key as src/utils/listing-seo.js (higher API rate limit for this server).
          ...(process.env.API_SERVER_KEY && { 'X-Rents-Server-Key': process.env.API_SERVER_KEY }),
        },
      });
      data = response.data || {};
    } catch (error) {
      // Without data we can't know which city / category pages have listings, so only the
      // main pages are listed (better than listing hundreds of possibly empty pages).
      console.error('Sitemap: could not load listings, only main pages are listed.', error?.message || error);
      return paths;
    }

    const listings = (data.listings || [])
      .map((item) => item?.attributes || item)
      .filter((l) => l?.url && l?.city && l?.category)
      .map((l) => ({ ...l, city: String(l.city).toLowerCase() }));

    // Groups used to find which pages are non-empty: "city", "city|category", "category".
    const byKey = new Map();
    const add = (key, date) => byKey.set(key, [...(byKey.get(key) || []), date]);

    listings.forEach((l) => {
      const date = lastmod(l.updated_at);

      // Listing detail pages.
      if (!WITHOUT_PAGE.includes(l.category)) {
        const path = SECTIONS.includes(l.category)
          ? `/${l.category}/${l.city}/${l.url}`
          : `/${l.city}/${l.category}/${l.url}`;
        paths.push(...withLanguages(path, { changefreq: 'weekly', priority: 0.8, lastmod: date }));
      }

      // City page counts every listing except services (same as the /search/{city} API).
      if (l.category !== 'services') {
        add(`city:${l.city}`, date);
        add('city:morocco', date);
      }
      if (CATEGORY_PAGES[l.category]) {
        add(`cat:${l.city}|${l.category}`, date);
        add(`cat:morocco|${l.category}`, date);
      }
      if (SECTIONS.includes(l.category)) {
        add(`section:${l.category}|${l.city}`, date);
        add(`section:${l.category}`, date);
      }
    });

    byKey.forEach((dates, key) => {
      const date = newest(dates);
      const [type, rest] = key.split(/:(.*)/s);

      if (type === 'city') {
        paths.push(...withLanguages(`/${rest}`, { changefreq: 'daily', priority: 0.8, lastmod: date }));
      } else if (type === 'cat') {
        const [city, category] = rest.split('|');
        paths.push(
          ...withLanguages(`/${city}/${CATEGORY_PAGES[category]}-rentals`, {
            changefreq: 'daily',
            priority: 0.9,
            lastmod: date,
          })
        );
      } else if (type === 'section') {
        const [section, city] = rest.split('|');
        // Section hub (/en/services) or section city page (/en/services/tamraght).
        paths.push(
          ...withLanguages(city ? `/${section}/${city}` : `/${section}`, {
            changefreq: 'daily',
            priority: city ? 0.7 : 0.8,
            lastmod: date,
          })
        );
      }
    });

    // Store pages.
    (data.stores || [])
      .map((item) => item?.attributes || item)
      .filter((s) => s?.url)
      .forEach((s) => {
        // Newest of the store record and its listings (the page lists them); the API sends
        // listings_updated_at since the backend change, older APIs only updated_at.
        const storeDate = newest([lastmod(s.updated_at), lastmod(s.listings_updated_at)]);
        paths.push(...withLanguages(`/store/${s.url}`, { changefreq: 'weekly', priority: 0.6, lastmod: storeDate }));
      });

    // Home pages show the newest listings; the stores directory changes with the stores.
    // (They had no real date: the build time, removed with autoLastmod: false.)
    const newestListing = newest(listings.map((l) => lastmod(l.updated_at)));
    const newestStore = newest(
      (data.stores || []).flatMap((st) => {
        const attrs = st?.attributes || st;
        return [lastmod(attrs?.updated_at), lastmod(attrs?.listings_updated_at)];
      })
    );
    paths.forEach((p) => {
      if ((p.loc === '/en' || p.loc === '/fr') && newestListing) p.lastmod = newestListing;
      if ((p.loc === '/en/stores' || p.loc === '/fr/stores') && newestStore) p.lastmod = newestStore;
    });

    // Blog posts (English only, at the site root).
    (data.articles || [])
      .map((item) => item?.attributes || item)
      .filter((a) => a?.url)
      .forEach((a) => {
        paths.push({ loc: encodePath(`/post/${a.url}`), changefreq: 'monthly', priority: 0.6, lastmod: lastmod(a.updated_at) });
      });

    // No duplicates.
    const seen = new Set();
    return paths.filter((p) => (seen.has(p.loc) ? false : seen.add(p.loc)));
  },
};

module.exports = config;
