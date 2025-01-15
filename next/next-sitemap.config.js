const axios = require('axios');

/** @type {import('next-sitemap').IConfig} */
const config = {
  siteUrl: 'https://www.rents.ma', // Your domain
  generateRobotsTxt: false, // Generate robots.txt alongside the sitemap
  sitemapSize: 7000, // Split sitemap if it exceeds this number of entries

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




      const categories = [

        { value: 'activities', label: 'Activities' },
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
        { value: 'eclairage', label: 'Eclairage' },
        { value: 'electrical-tools', label: 'Electrical Tools' },
        { value: 'football', label: 'Football' },
        { value: 'tennis', label: 'Tennis' },
        { value: 'furniture', label: 'Furniture' },
        { value: 'gaming', label: 'Gaming' },
        { value: 'golf', label: 'Golf' },
        { value: 'home-appliances', label: 'Home Appliances' },

        { value: 'jewelry', label: 'Jewelry' },
        { value: 'ladders', label: 'Ladders' },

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
        { value: 'photography', label: 'Photography' },
        { value: 'power-tools', label: 'Power Tools' },
        { value: 'pressure-washers', label: 'Pressure Washers' },
        { value: 'printers', label: 'Printers' },
        { value: 'hunting', label: 'Hunting' },
        { value: 'billiard', label: 'Billiard' }
      ];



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
        { value: 'safi', label: 'Safi' },
        { value: 'temara', label: 'Temara' },
        { value: 'inzegan', label: 'Inzegan' },
        { value: 'mohammedia', label: 'Mohammedia' },
        { value: 'laayoune', label: 'Laayoune' },
        { value: 'khouribga', label: 'Khouribga' },
        { value: 'beni-mellal', label: 'Beni Mellal' },
        { value: 'el-jadida', label: 'El Jadida' },
        { value: 'taza', label: 'Taza' },
        { value: 'ait-melloul', label: 'Ait Melloul' },
        { value: 'nador', label: 'Nador' },
        { value: 'settat', label: 'Settat' },
        { value: 'ksar-el-kbir', label: 'Ksar El Kbir' },
        { value: 'larache', label: 'Larache' },
        { value: 'khemisset', label: 'Khemisset' },
        { value: 'guelmim', label: 'Guelmim' },
        { value: 'berrechid', label: 'Berrechid' },
        { value: 'wad-zam', label: 'Wad Zam' },
        { value: 'fikih-ben-saleh', label: 'Fkih Ben Saleh' },
        { value: 'taourirt', label: 'Taourirt' },
        { value: 'berkane', label: 'Berkane' },
        { value: 'sidi-slimane', label: 'Sidi Slimane' },
        { value: 'errachidia', label: 'Errachidia' },
        { value: 'sidi-kacem', label: 'Sidi Kacem' },
        { value: 'khenifra', label: 'Khenifra' },
        { value: 'tifelt', label: 'Tifelt' },
        { value: 'ouarzazate', label: 'Ouarzazate' },
        { value: 'zagora', label: 'Zagora' },
        { value: 'taghazout', label: 'Taghazout' },
        { value: 'essaouira', label: 'Essaouira' },
        { value: 'taroudant', label: 'Taroudant' },
        { value: 'el-kelaa-des-sraghna', label: 'El Kelaa des Sraghna' },
        { value: 'oulad-teima', label: 'Oulad Teima' },
        { value: 'youssoufia', label: 'Youssoufia' },
        { value: 'sefrou', label: 'Sefrou' },
        { value: 'ben-guerir', label: 'Ben Guerir' },
        { value: 'tan-tan', label: 'Tan-Tan' },
        { value: 'ouazzane', label: 'Ouazzane' },
        { value: 'guercif', label: 'Guercif' },
        { value: 'dakhla', label: 'Dakhla' },
        { value: 'hoceima', label: 'Hoceima' },
        { value: 'all-cities', label: 'all-cities' },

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
            loc: `/post/${article.attributes.url}`,
            changefreq: 'daily',
            priority: 0.7,
            lastmod: article.attributes.updated_at || new Date().toISOString(),
          }))
        ),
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

        { loc: '/ar', changefreq: 'weekly', priority: 0.6 },

        // Homepage (default)
        { loc: '/', changefreq: 'weekly', priority: 0.6 },
      ];

      const categoryPaths = languages.flatMap(lang =>

        cities.flatMap(city =>
          categories.flatMap(category => {

            const categoryForRent = `${category.value}-for-rent`;

            return [


                {
                  loc: `/${lang}/${city.value}/${category.value}`,
                  changefreq: 'daily',
                  priority: 0.7,

                },

                {
                  loc: `/${lang}/${city.value}/${category.value}/${categoryForRent}`,
                  changefreq: 'daily',
                  priority: 0.7,

                },









            ];


          })
        )
      );



      const servicePaths = languages.flatMap(lang =>
        cities.flatMap(city => [
          {
            loc: `/${lang}/jobs/${city.value}`,
            changefreq: 'daily',
            priority: 0.8,
          },
          {
            loc: `/${lang}/restaurants/${city.value}`,
            changefreq: 'daily',
            priority: 0.8,
          },
          {
            loc: `/${lang}/services/${city.value}`,
            changefreq: 'daily',
            priority: 0.8,
          },

          {
                  loc: `/${lang}/${city.value}`,
                  changefreq: 'daily',
                  priority: 0.8,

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
