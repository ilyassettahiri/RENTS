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
    order: '2',
    subheader: 'MaterielProfessionnel',
    items: [
      { value: 'electrical-tools', title: 'Electrical Tools',  },

      { value: 'mechanical-tools', title: 'Mechanical Tools',  },
      { value: 'power-tools', title: 'Power Tools',  },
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

      { value: 'cameras', title: 'Cameras',  },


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

    { title: 'Activities', path: langPaths.activitie.activities },

    { title: 'Excursions', path: langPaths.excursion.excursions },
    { title: 'Tours', path: langPaths.tour.tours },




    { title: 'Services', path: langPaths.career.jobs },
    // { title: 'Jobs', path: langPaths.job.jobbs },
    { title: 'Stores', path: langPaths.eLearning.courses },
    {
      title: 'All',
      path: `/${lang}${paths.pages}`,
      children: localizedPageLinks, // Use the localized page links with prefixed paths
    },
  ];
};
