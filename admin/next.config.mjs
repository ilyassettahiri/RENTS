const isStaticExport = 'false';

const nextConfig = {
  trailingSlash: true,
  // Don't advertise the framework ("X-Powered-By: Next.js")
  poweredByHeader: false,

  // No image optimizer (as on rents.ma): the admin never uses next/image, but /_next/image/
  // answered anyone without signing in, and Next 14's optimizer has unpatched remote code
  // execution advisories (GHSA-2xp9-vwfh-vxw4, GHSA-2464-fhr4-w9xw). Now it answers 404.
  images: { unoptimized: true },

  // Security headers on every admin page (2026-12-03): there were none, on the site that shows
  // company documents and payments. Same values as rents.ma (next/next.config.mjs).
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // HTTPS only for a year
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          // Browsers must not guess file types
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // No other site can show the admin in a frame (clickjacking)
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          // Admin addresses (company and booking IDs) are not sent to other sites
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
        ],
      },
    ];
  },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  env: {
    BUILD_STATIC_EXPORT: isStaticExport,
  },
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
  ...(isStaticExport === 'true' && {
    output: 'export',
  }),
};

export default nextConfig;
