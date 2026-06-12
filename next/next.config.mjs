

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
  'mechanical-tools':'mechanical-tool',
  'electrical-tools':'electrical-tool',

  cameras:           'camera',
};



const nextConfig = {
  trailingSlash: false,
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
    const locales = ['en','fr','ar'];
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

    return redirects;
  },



};

export default nextConfig;
