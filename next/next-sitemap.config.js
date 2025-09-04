const axios = require('axios');

/** @type {import('next-sitemap').IConfig} */
const config = {
  siteUrl: 'https://rents.ma', // Your domain
  generateRobotsTxt: false, // Generate robots.txt alongside the sitemap
  sitemapSize: 7000, // Split sitemap if it exceeds this number of entries

  alternateRefs: [
    { hrefLang: 'en', href: 'https://rents.ma/en' },
    { hrefLang: 'fr', href: 'https://rents.ma/fr' },
    { hrefLang: 'ar', href: 'https://rents.ma/ar' },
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




      const categories = [


        { value: 'apartments', label: 'Apartments' },
        { value: 'cars', label: 'Cars' },

        { value: 'motorcycles', label: 'Motorcycles' },

        { value: 'surf', label: 'Surf' },

        { value: 'transportation', label: 'Transportation' },
        { value: 'offices', label: 'Offices' },

        { value: 'engins', label: 'Engins' },


        { value: 'bicycles', label: 'Bicycles' },
        { value: 'villas', label: 'Villas' },

        { value: 'boats', label: 'Boats' },

        { value: 'airport-taxis', label: 'Airport Taxis' },
        { value: 'riads', label: 'Riads' },

        { value: 'scooters', label: 'Scooters' },
        { value: 'diving', label: 'Diving' },
        { value: 'trucks', label: 'Trucks' },
        { value: 'caravans', label: 'Caravans' },

        { value: 'clothes', label: 'Clothes' },

        { value: 'drones', label: 'Drones' },

        { value: 'electrical-tools', label: 'Electrical Tools' },
        { value: 'football', label: 'Football' },
        { value: 'tennis', label: 'Tennis' },
        { value: 'furniture', label: 'Furniture' },
        { value: 'gaming', label: 'Gaming' },
        { value: 'golf', label: 'Golf' },
        { value: 'home-appliances', label: 'Home Appliances' },

        { value: 'jewelry', label: 'Jewelry' },


        { value: 'lighting', label: 'Lighting' },
        { value: 'books', label: 'Books' },
        { value: 'shops', label: 'Shops' },
        { value: 'houses', label: 'Houses' },
        { value: 'mechanical-tools', label: 'Mechanical Tools' },




        { value: 'boxing', label: 'Boxing' },

        { value: 'cameras', label: 'Cameras' },



        { value: 'tents', label: 'Tents' },
        { value: 'lands', label: 'Lands' },
        { value: 'audio', label: 'Audio' },
        { value: 'tablets', label: 'Tablets' },
        { value: 'laptops', label: 'Laptops' },
        { value: 'sound-systems', label: 'Sound Systems' },
        { value: 'routers', label: 'Routers' },
        { value: 'chargers', label: 'Chargers' },
        { value: 'gym', label: 'Gym' },
        { value: 'musical', label: 'Musical' },

        { value: 'power-tools', label: 'Power Tools' },
        { value: 'pressure-washers', label: 'Pressure Washers' },
        { value: 'printers', label: 'Printers' },
        { value: 'hunting', label: 'Hunting' },
        { value: 'billiard', label: 'Billiard' }
      ];


      const seoCategoryMap = {
        cars:              'car',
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
        musical:           'musical-instrument',
        'power-tools':     'power-tool',
        'pressure-washers':'pressure-washer',
        printers:          'printer',
        hunting:           'hunting',
        billiard:          'billiard',


        villas:            'villa',
        apartments:        'apartment',
        houses:            'house',
        offices:           'office',
      };


      const cities = [
        { value: 'casablanca', label: 'Casablanca' },
        { value: 'marrakech', label: 'Marrakech' },
        { value: 'fes', label: 'Fes' },
        { value: 'sale', label: 'Sale' },
        { value: 'tangier', label: 'Tangier' },
        { value: 'rabat', label: 'Rabat' },
        { value: 'meknes', label: 'Meknes' },
        { value: 'oujda', label: 'Oujda' },
        { value: 'kenitra', label: 'Kenitra' },
        { value: 'agadir', label: 'Agadir' },
        { value: 'tetouan', label: 'Tetouan' },

        { value: 'errachidia', label: 'Errachidia' },

        { value: 'ouarzazate', label: 'Ouarzazate' },
        { value: 'zagora', label: 'Zagora' },
        { value: 'taghazout', label: 'Taghazout' },
        { value: 'essaouira', label: 'Essaouira' },


        { value: 'dakhla', label: 'Dakhla' },

        { value: 'morocco', label: 'morocco' },

      ];




      // Map paths dynamically
      const dynamicPaths = [
        // Listings
        ...listings.flatMap((listing) =>
          languages.flatMap((lang) => {

            const categoryForRent = `${listing.attributes.category}-for-rent`;

            const paths = [ ];


            if (listing.attributes.category === 'jobs') {
              paths.push({
                loc: `/${lang}/jobs/${listing.attributes.city}/${listing.attributes.type}/${listing.attributes.url}`,
                changefreq: 'daily',
                priority: 1,

              });
            } else if (listing.attributes.category === 'services') {
              paths.push({
                loc: `/${lang}/services/${listing.attributes.city}/${listing.attributes.type}/${listing.attributes.url}`,
                changefreq: 'daily',
                priority: 1,

              });
            } else if (listing.attributes.category === 'restaurants') {
              paths.push({
                  loc: `/${lang}/restaurants/${listing.attributes.city}/${listing.attributes.type}/${listing.attributes.url}`,
                  changefreq: 'daily',
                  priority: 1,

              });
            } else if (listing.attributes.category === 'activities') {
              paths.push({
                  loc: `/${lang}/activities/${listing.attributes.city}/${listing.attributes.type}/${listing.attributes.url}`,
                  changefreq: 'daily',
                  priority: 1,

              });
            } else if (listing.attributes.category === 'tours') {
              paths.push({
                  loc: `/${lang}/tours/${listing.attributes.city}/${listing.attributes.type}/${listing.attributes.url}`,
                  changefreq: 'daily',
                  priority: 1,

              });
            } else if (listing.attributes.category === 'excursions') {
              paths.push({
                  loc: `/${lang}/excursions/${listing.attributes.city}/${listing.attributes.type}/${listing.attributes.url}`,
                  changefreq: 'daily',
                  priority: 1,

              });





            } else {
              paths.push({
                loc: `/${lang}/${listing.attributes.city}/${listing.attributes.category}/${categoryForRent}/${listing.attributes.url}`,
                changefreq: 'daily',
                priority: 1,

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
            priority: 1,

          }))
        ),
        // Articles
        ...articles.map((article) => ({
          loc: `/post/${article.attributes.url}`,
          changefreq: 'daily',
          priority: 1,
        })),
      ];

      const staticPaths = [
        // English static paths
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


        { loc: '/ar/stores', changefreq: 'weekly', priority: 0.6 },

        { loc: '/en/jobs', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/jobs', changefreq: 'weekly', priority: 0.6 },

        { loc: '/ar/jobs', changefreq: 'weekly', priority: 0.6 },


        { loc: '/en/restaurants', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/restaurants', changefreq: 'weekly', priority: 0.6 },

        { loc: '/ar/restaurants', changefreq: 'weekly', priority: 0.6 },


        { loc: '/en/services', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/services', changefreq: 'weekly', priority: 0.6 },

        { loc: '/ar/services', changefreq: 'weekly', priority: 0.6 },


        { loc: '/en/activities', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/activities', changefreq: 'weekly', priority: 0.6 },

        { loc: '/ar/activities', changefreq: 'weekly', priority: 0.6 },


        { loc: '/en/tours', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/tours', changefreq: 'weekly', priority: 0.6 },

        { loc: '/ar/tours', changefreq: 'weekly', priority: 0.6 },


        { loc: '/en/excursions', changefreq: 'weekly', priority: 0.6 },
        { loc: '/fr/excursions', changefreq: 'weekly', priority: 0.6 },

        { loc: '/ar/excursions', changefreq: 'weekly', priority: 0.6 },


        { loc: '/ar', changefreq: 'weekly', priority: 0.6 },

        // Homepage (default)
        { loc: '/', changefreq: 'weekly', priority: 0.6 },
      ];

      const categoryPaths = languages.flatMap(lang =>

        cities.flatMap(city =>
          categories.flatMap(category => {

            const categoryForRent = `${category.value}-for-rent`;
            const seoRental = `${seoCategoryMap[category.value]}-rentals`;


            return [


                {
                  loc: `/${lang}/${city.value}/${category.value}/${categoryForRent}`,



                },


                {
                  loc: `/${lang}/${city.value}/${seoRental}`,
                },








            ];


          })
        )
      );



      const servicePaths = languages.flatMap(lang =>
        cities.flatMap(city => [
          {
            loc: `/${lang}/jobs/${city.value}`,


          },
          {
            loc: `/${lang}/restaurants/${city.value}`,


          },
          {
            loc: `/${lang}/services/${city.value}`,


          },

          {
            loc: `/${lang}/activities/${city.value}`,


          },

          {
            loc: `/${lang}/tours/${city.value}`,


          },

          {
            loc: `/${lang}/excursions/${city.value}`,


          },



        ])
      );



      return [...dynamicPaths, ...staticPaths, ...categoryPaths, ...servicePaths];
    } catch (error) {
      console.error('Error fetching listings, stores, and articles:', error);
      return [];
    }
  },
};

module.exports = config; // Use CommonJS export
