

const seoCategoryMap = {
  cars:              'car',
  villas:            'villa',
  apartments:        'apartment',
  motorcycles:       'motorcycle',
  surf:              'surf',
  transportation:    'transportation',
  bicycles:          'bicycle',
  boats:             'boat',
  'airport-taxis':   'airport-taxi',
  riads:             'riad',
  scooters:          'scooter',
  caravans:          'caravan',



};



// Content-Security-Policy. It ran in "report only" mode first (browsers only printed what it
// would block) and no page on rents.ma triggered it, so it is now enforced. The site's own hosts (API, images) come from the NEXT_PUBLIC_* settings, so the same
// policy works locally and on rents.ma. Inline scripts stay allowed: Next.js adds inline scripts
// to every page and cached pages can't carry a per-request nonce.
const ownOrigins = [
  process.env.NEXT_PUBLIC_API_URL,
  process.env.NEXT_PUBLIC_SERVER_URL,
  process.env.NEXT_PUBLIC_ASSET_URL,
  process.env.NEXT_PUBLIC_IMAGE_BASE_URL,
  process.env.NEXT_PUBLIC_IMAGE_BLOGCATEGORY,
  process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL,
  process.env.NEXT_PUBLIC_IMAGE_LISTING_LARGE,
  process.env.NEXT_PUBLIC_IMAGE_LISTING_XLARGE,
  process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL,
  'https://cdn.rents.ma',
]
  .map((value) => {
    try {
      return new URL(value).origin;
    } catch (error) {
      return null; // empty or relative setting: same origin, already covered by 'self'
    }
  })
  .filter((origin, index, list) => origin && list.indexOf(origin) === index)
  .join(' ');

const contentSecurityPolicy = [
  "default-src 'self'",
  // Google Analytics, Google Maps, Cloudflare's visitor statistics
  // 'unsafe-eval' only under `next dev`, whose hot reload needs it (pages never hydrated locally)
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://maps.googleapis.com https://static.cloudflareinsights.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://maps.gstatic.com",
  `img-src 'self' data: blob: ${ownOrigins} https://*.googleapis.com https://*.gstatic.com https://*.google-analytics.com https://*.googletagmanager.com https://i.ytimg.com`,
  "font-src 'self' data: https://fonts.gstatic.com",
  // API and images, Maps and its address lookups, icons (Iconify), Analytics, real-time messages (Pusher)
  `connect-src 'self' ${ownOrigins} https://maps.googleapis.com https://api.iconify.design https://api.simplesvg.com https://api.unisvg.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://cloudflareinsights.com https://*.pusher.com wss://*.pusher.com`,
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const nextConfig = {
  trailingSlash: false,
  // The site never uses next/image (plain <img> and the CDN), so the built-in image optimizer
  // (/_next/image) is switched off: several Next.js 14 security advisories (denial of service,
  // SVG handling) target that endpoint, which answered on the live site although nothing used it.
  images: { unoptimized: true },
  // Don't advertise the framework ("x-powered-by: Next.js") to people probing for its known flaws.
  poweredByHeader: false,

  // Security headers on every page (there were none). No Content-Security-Policy yet: Google
  // Analytics, Maps and Pusher need careful rules, so that is a separate change.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // HTTPS only for a year (rents.ma itself; subdomains are not included).
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          // Browsers must not guess file types (blocks some injected-script tricks).
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Other sites can't show these pages in a frame (clickjacking on sign-in or checkout).
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // Full addresses stay on rents.ma; other sites only see "rents.ma" as the referrer.
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // The site uses none of these: turn them off for every page and embedded script.
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          // Enforced after a report-only period with no violations on rents.ma (see above).
          // To go back to reporting only, rename the key to 'Content-Security-Policy-Report-Only'.
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
        ],
      },
    ];
  },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,

  modularizeImports: {
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
    },
    '@mui/material': {
      transform: '@mui/material/{{member}}',
    },
    '@mui/lab': {
      transform: '@mui/lab/{{member}}',
    },
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });

    return config;
  },


  async redirects() {
    const locales = ['en','fr'];
    const redirects = [];

    // build one redirect per locale & per category
    Object.entries(seoCategoryMap).forEach(([plural, singular]) => {
      locales.forEach((lang) => {
        redirects.push({
          source: `/${lang}/:city/${plural}`,
          destination: `/${lang}/:city/${singular}-rentals`,
          permanent: true,
        });
        // optional: also catch trailing slash
        redirects.push({
          source: `/${lang}/:city/${plural}/`,
          destination: `/${lang}/:city/${singular}-rentals/`,
          permanent: true,
        });
      });
    });

    // English site pages live without /en (/about, /faqs...): /en/about etc. answered 404 when
    // typed or linked from elsewhere. Send them to the real page.
    ['about', 'contact-us', 'faqs', 'partners', 'partners/terms', 'blog', 'privacy-policy', 'terms-of-service'].forEach((page) => {
      redirects.push({ source: `/en/${page}`, destination: `/${page}`, permanent: true });
    });
    redirects.push({ source: '/en/post/:url', destination: '/post/:url', permanent: true });

    // Addresses people type to sign in or sign up (rents.ma/login, /fr/connexion...): all 404'd,
    // the pages are under /auth. Temporary redirects, in case these paths get pages one day.
    const typedAuth = {
      en: { login: ['login', 'signin', 'sign-in'], register: ['register', 'signup', 'sign-up'], dashboard: ['account', 'my-account'] },
      fr: { login: ['login', 'connexion', 'se-connecter'], register: ['register', 'inscription', 'signup'], dashboard: ['compte', 'mon-compte', 'account'] },
    };
    Object.entries(typedAuth).forEach(([lang, pages]) => {
      pages.login.forEach((p) => redirects.push({ source: `/${lang}/${p}`, destination: `/${lang}/auth/login`, permanent: false }));
      pages.register.forEach((p) => redirects.push({ source: `/${lang}/${p}`, destination: `/${lang}/auth/register`, permanent: false }));
      pages.dashboard.forEach((p) => redirects.push({ source: `/${lang}/${p}`, destination: `/${lang}/dashboard`, permanent: false }));
    });
    ['login', 'signin', 'sign-in'].forEach((p) => redirects.push({ source: `/${p}`, destination: '/en/auth/login', permanent: false }));
    ['register', 'signup', 'sign-up'].forEach((p) => redirects.push({ source: `/${p}`, destination: '/en/auth/register', permanent: false }));
    ['dashboard', 'account'].forEach((p) => redirects.push({ source: `/${p}`, destination: '/en/dashboard', permanent: false }));

    return redirects;
  },



};

export default nextConfig;
