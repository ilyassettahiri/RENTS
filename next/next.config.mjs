

const seoCategoryMap = {
  cars:              'car',
  villas:            'villa',
  apartments:        'apartment',
  houses:            'house',
  offices:           'office',
  motorcycles:       'motorcycle',
  surf:              'surf',
  transportation:    'transportation',
  bicycles:          'bicycle',
  boats:             'boat',
  'airport-taxis':   'airport-taxi',
  riads:             'riad',
  scooters:          'scooter',
  diving:            'diving',
  trucks:            'truck',
  caravans:          'caravan',
  clothes:           'clothing',
  engins:            'engin',
  drones:            'drone',
  'electrical-tools':'electrical-tool',
  football:          'football',
  tennis:            'tennis',
  furniture:         'furniture',
  gaming:            'gaming',
  golf:              'golf',
  'home-appliances':'home-appliance',
  jewelry:           'jewelry',
  ladders:           'ladder',
  lighting:          'lighting',
  books:             'book',
  shops:             'shop',
  'mechanical-tools':'mechanical-tool',
  boxing:            'boxing',
  cameras:           'camera',
  tents:             'tent',
  lands:             'land',
  audio:             'audio',
  tablets:           'tablet',
  laptops:           'laptop',
  'sound-systems':   'sound-system',
  routers:           'router',
  chargers:          'charger',
  gym:               'gym',
  'musical-instrument': 'musical-instrument',
  'power-tools':     'power-tool',
  'pressure-washers':'pressure-washer',
  printers:          'printer',
  hunting:           'hunting',
  billiard:          'billiard',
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
