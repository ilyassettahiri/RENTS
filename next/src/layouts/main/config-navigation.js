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

    { title: 'Activities', path: langPaths.activities.list },

    { title: 'Excursions', path: langPaths.excursions.list },
    { title: 'Tours', path: langPaths.tours.list },




    { title: 'Services', path: langPaths.services.list },
    // { title: 'Jobs', path: langPaths.job.jobbs },
    { title: 'Stores', path: langPaths.stores.list },
    {
      title: 'All',
      path: `/${lang}${paths.pages}`,
      children: localizedPageLinks, // Use the localized page links with prefixed paths
    },
  ];
};
