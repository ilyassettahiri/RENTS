import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

export const pageLinks = [

  {
    order: '1',
    subheader: 'Immobilier',
    items: [
      { value: 'apartments', title: 'Apartments',  },


      { value: 'riads', title: 'Riads',  },

      { value: 'villas', title: 'Villas',  },
    ],
  },



  {
    order: '3',
    subheader: 'EquipementpourEvenements',
    items: [


      { value: 'scooters', title: 'Scooters',  },

      { value: 'transportation', title: 'Transportation',  },
      { value: 'bicycles', title: 'Bicycles',  },
    ],
  },



  {
    order: '4',
    subheader: 'BienetreSport',
    items: [


      { value: 'surf', title: 'Surf',  },

       { value: 'airport-taxis', title: 'Airport Taxis',  },

    ],
  },

  {
    order: '5',
    subheader: 'Vehicule',
    items: [
      { value: 'boats', title: 'Boats',  },

      { value: 'caravans', title: 'Caravans',  },
      { value: 'cars', title: 'Cars',  },


    ],
  },


  {
    order: '6',
    subheader: 'Electronic',
    items: [




      { value: 'motorcycles', title: 'Motorcycles',  },

    ],
  },









];

// `listed`: categories with listings (null = unknown, show every item). Items with a `category`
// are left out when it has none: "Tours" led to an empty page from every page of the site.
export const navConfig = (lang = 'en', listed = null) => {
  const langPaths = paths(lang);

  // Map pageLinks to include language prefix
  const localizedPageLinks = pageLinks.map(section => ({
    ...section,
    items: section.items.map(item => ({
      ...item,
      path: `/${lang}${item.path || '/'}`, // Prefix with language
    })),
  }));

  const items = [
    // The main rentals were missing from the menu (only activities, tours, services, stores).
    { title: 'Scooters', path: `/${lang}/morocco/motorcycle-rentals`, category: ['motorcycles', 'scooters'] },
    { title: 'Cars', path: `/${lang}/morocco/car-rentals`, category: ['cars'] },
    { title: 'Surf', path: `/${lang}/morocco/surf-rentals`, category: ['surf'] },
    // Airport taxis are a main category on the homepage but were missing from the menu. Phone menu
    // only (mobileOnly): the desktop header has no room left for "Taxis d'aéroport".
    {
      title: 'Airport Taxis',
      path: `/${lang}/morocco/airport-taxi-rentals`,
      category: ['airport-taxis'],
      mobileOnly: true,
    },
    { title: 'Activities', path: langPaths.activities.list, category: ['activities'] },
    { title: 'Tours', path: langPaths.tours.list, category: ['tours'] },
    { title: 'Services', path: langPaths.services.list, category: ['services'] },
    // { title: 'Jobs', path: langPaths.job.jobbs },
    { title: 'Stores', path: langPaths.stores.list },
  ];

  const known = Array.isArray(listed) && listed.length > 0;
  return items
    .filter((item) => !known || !item.category || item.category.some((c) => listed.includes(c)))
    .map(({ category, ...item }) => item);
};
