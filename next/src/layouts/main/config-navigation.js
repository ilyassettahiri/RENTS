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

export const navConfig = (lang = 'en') => {
  const langPaths = paths(lang);

  // Map pageLinks to include language prefix
  const localizedPageLinks = pageLinks.map(section => ({
    ...section,
    items: section.items.map(item => ({
      ...item,
      path: `/${lang}${item.path || '/'}`, // Prefix with language
    })),
  }));

  return [
    // The main rentals were missing from the menu (only activities, tours, services, stores).
    { title: 'Scooters', path: `/${lang}/morocco/motorcycle-rentals` },
    { title: 'Cars', path: `/${lang}/morocco/car-rentals` },
    { title: 'Surf', path: `/${lang}/morocco/surf-rentals` },

    { title: 'Activities', path: langPaths.activities.list },


    { title: 'Tours', path: langPaths.tours.list },




    { title: 'Services', path: langPaths.services.list },
    // { title: 'Jobs', path: langPaths.job.jobbs },
    { title: 'Stores', path: langPaths.stores.list },

  ];
};
