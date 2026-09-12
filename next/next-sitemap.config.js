const axios = require('axios');

/** @type {import('next-sitemap').IConfig} */
const config = {
  siteUrl: 'https://rents.ma',
  generateRobotsTxt: false,
  sitemapSize: 7000,

  alternateRefs: [
    { hrefLang: 'en', href: 'https://rents.ma/en' },
    { hrefLang: 'fr', href: 'https://rents.ma/fr' },
  ],

  additionalPaths: async (config) => {
    const languages = ['en', 'fr'];

    const categories = [
      { value: 'motorcycles', label: 'Motorcycles' },
      { value: 'surf', label: 'Surf' },
      { value: 'cars', label: 'Cars' },
      { value: 'villas', label: 'Villas' },
      { value: 'apartments', label: 'Apartments' },
      { value: 'transportation', label: 'Transportation' },
      { value: 'bicycles', label: 'Bicycles' },
      { value: 'boats', label: 'Boats' },
      { value: 'airport-taxis', label: 'Airport Taxis' },
      { value: 'riads', label: 'Riads' },
      { value: 'scooters', label: 'Scooters' },
      { value: 'caravans', label: 'Caravans' },
    ];

    const seoCategoryMap = {
      motorcycles: 'motorcycle',
      surf: 'surf',
      cars: 'car',
      villas: 'villa',
      apartments: 'apartment',
      transportation: 'transportation',
      bicycles: 'bicycle',
      boats: 'boat',
      'airport-taxis': 'airport-taxi',
      riads: 'riad',
      scooters: 'scooter',
      caravans: 'caravan',
    };

    const cities = [
      { value: 'marrakech', label: 'Marrakech' },
      { value: 'agadir', label: 'Agadir' },
      { value: 'casablanca', label: 'Casablanca' },
      { value: 'fes', label: 'Fes' },
      { value: 'tangier', label: 'Tangier' },
      { value: 'rabat', label: 'Rabat' },
      { value: 'taghazout', label: 'Taghazout' },
      { value: 'tamraght', label: 'Tamraght' },
      { value: 'tetouan', label: 'Tetouan' },
      { value: 'essaouira', label: 'Essaouira' },
      { value: 'chefchaouen', label: 'Chefchaouen' },
      { value: 'merzouga', label: 'Merzouga' },
      { value: 'ouarzazate', label: 'Ouarzazate' },
      { value: 'errachidia', label: 'Errachidia' },
      { value: 'dakhla', label: 'Dakhla' },
      { value: 'imsouane', label: 'Imsouane' },
      { value: 'morocco', label: 'morocco' },
    ];

    // Static & Category paths defined outside API logic so they never fail
    const staticPaths = [
      { loc: '/about', changefreq: 'weekly', priority: 0.6 },
      { loc: '/blog', changefreq: 'weekly', priority: 0.6 },
      { loc: '/contact-us', changefreq: 'weekly', priority: 0.6 },
      { loc: '/faqs', changefreq: 'weekly', priority: 0.6 },
      { loc: '/privacy-policy', changefreq: 'weekly', priority: 0.6 },
      { loc: '/en/stores', changefreq: 'weekly', priority: 0.6 },
      { loc: '/terms-of-service', changefreq: 'weekly', priority: 0.6 },
      { loc: '/en', changefreq: 'weekly', priority: 0.6 },
      { loc: '/fr/stores', changefreq: 'weekly', priority: 0.6 },
      { loc: '/fr', changefreq: 'weekly', priority: 0.6 },
      { loc: '/en/services', changefreq: 'weekly', priority: 0.6 },
      { loc: '/fr/services', changefreq: 'weekly', priority: 0.6 },
      { loc: '/en/activities', changefreq: 'weekly', priority: 0.6 },
      { loc: '/fr/activities', changefreq: 'weekly', priority: 0.6 },
      { loc: '/en/tours', changefreq: 'weekly', priority: 0.6 },
      { loc: '/fr/tours', changefreq: 'weekly', priority: 0.6 },
      { loc: '/en/excursions', changefreq: 'weekly', priority: 0.6 },
      { loc: '/fr/excursions', changefreq: 'weekly', priority: 0.6 },
      { loc: '/', changefreq: 'weekly', priority: 0.6 },
    ];

    const categoryPaths = languages.flatMap((lang) =>
      cities.flatMap((city) =>
        categories.flatMap((category) => [
          {
            loc: `/${lang}/${city.value}/${seoCategoryMap[category.value]}-rentals`,
          },
        ])
      )
    );

    const servicePaths = languages.flatMap((lang) =>
      cities.flatMap((city) => [
        { loc: `/${lang}/services/${city.value}` },
        { loc: `/${lang}/activities/${city.value}` },
        { loc: `/${lang}/tours/${city.value}` },
        { loc: `/${lang}/excursions/${city.value}` },
      ])
    );

    let dynamicPaths = [];

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL is undefined');

      const listingEndpoint = `${API_URL}/cancelleds`; // Double check if endpoint name is correct

      const response = await axios.get(listingEndpoint, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      });

      const listings = response.data?.listings || [];
      const stores = response.data?.stores || [];
      const articles = response.data?.articles || [];

      dynamicPaths = [
        ...listings.flatMap((listing) =>
          languages.flatMap((lang) => {
            const category = listing?.attributes?.category;
            const city = listing?.attributes?.city;
            const url = listing?.attributes?.url;

            if (!url || !city) return [];

            const specialCategories = ['services', 'activities', 'tours', 'excursions'];

            if (specialCategories.includes(category)) {
              return [
                {
                  loc: `/${lang}/${category}/${city}/${url}`,
                  changefreq: 'daily',
                  priority: 1,
                },
              ];
            }

            return [
              {
                loc: `/${lang}/${city}/${category}/${url}`,
                changefreq: 'daily',
                priority: 1,
              },
            ];
          })
        ),
        ...stores.flatMap((store) =>
          languages.map((lang) => ({
            loc: `/${lang}/store/${store?.attributes?.url}`,
            changefreq: 'daily',
            priority: 1,
          }))
        ),
        ...articles.map((article) => ({
          loc: `/post/${article?.attributes?.url}`,
          changefreq: 'daily',
          priority: 1,
        })),
      ];
    } catch (error) {
      console.error('Error fetching dynamic sitemap paths:', error?.message || error);
    }

    return [...staticPaths, ...categoryPaths, ...servicePaths, ...dynamicPaths];
  },
};

module.exports = config;
