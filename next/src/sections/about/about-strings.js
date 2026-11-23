// About page texts. The page gets its language as a prop (/about is English, /fr/about French).
//
// The texts only state what the site offers today (scooters, cars, surf gear, activities and
// services around Tamraght, Taghazout and Agadir; nothing paid online). The previous copy promised
// apartments in Marrakech and Casablanca and a "secure checkout", which the site does not have.
const STRINGS = {
  en: {
    overline: 'Rentals in Tamraght, Taghazout & Agadir',
    title: 'Local rentals for your surf trip in Morocco',
    intro:
      'RENTS.ma connects travellers with local rental partners around Tamraght, Taghazout and Agadir. Compare scooters, cars, surfboards and local activities, book online in a few minutes, and pay the provider at pickup.',
    stats: {
      listings: 'Active listings',
      partners: 'Partners',
      cities: 'Cities',
      clients: 'Customers',
    },
    offerTitle: 'What you can rent',
    offerSubtitle: 'Everything you need to get around and enjoy the coast.',
    offers: [
      {
        title: 'Scooters & motorbikes',
        description:
          'Surf scooters with board racks and motorbikes, often delivered to your accommodation in Tamraght and Taghazout.',
      },
      {
        title: 'Cars',
        description:
          'Cars for the airport run, road trips along the coast or day trips inland from Agadir and Tamraght.',
      },
      {
        title: 'Surf gear',
        description: 'Surfboards and wetsuits from local shops, by the day or by the week.',
      },
      {
        title: 'Activities & services',
        description:
          'Local activities, tours and practical services such as luggage and board storage, when partners offer them.',
      },
    ],
    whyTitle: 'Why book with RENTS.ma?',
    why: [
      {
        title: 'Local partners',
        description:
          'Every listing comes from a rental shop or host based in the area. You can message them on WhatsApp before booking.',
      },
      {
        title: 'Nothing to pay online',
        description:
          'Book in a few minutes and pay the provider at pickup or delivery. Free cancellation up to 24 hours before pickup.',
      },
      {
        title: 'Built in Tamraght',
        description:
          'RENTS.ma is run from Tamraght, near Agadir. We know the spots, the roads and what surf travellers need.',
      },
    ],
    imageAlt: 'Surf trip on the Moroccan coast',
    partnerTitle: 'Do you rent out scooters, cars or surf gear?',
    partnerText:
      'Open your store on RENTS.ma: add your listings with photos and prices and receive bookings from travellers in Tamraght, Taghazout and Agadir.',
    partnerCta: 'Create a seller account',
  },
  fr: {
    overline: 'Locations à Tamraght, Taghazout et Agadir',
    title: 'Des locations locales pour votre séjour surf au Maroc',
    intro:
      "RENTS.ma met en relation les voyageurs avec des loueurs locaux à Tamraght, Taghazout et Agadir. Comparez scooters, voitures, planches de surf et activités, réservez en ligne en quelques minutes et payez le loueur à la prise en charge.",
    stats: {
      listings: 'Annonces actives',
      partners: 'Partenaires',
      cities: 'Villes',
      clients: 'Clients',
    },
    offerTitle: 'Ce que vous pouvez louer',
    offerSubtitle: 'Tout pour vous déplacer et profiter de la côte.',
    offers: [
      {
        title: 'Scooters et motos',
        description:
          'Scooters avec porte-planche et motos, souvent livrés à votre logement à Tamraght et Taghazout.',
      },
      {
        title: 'Voitures',
        description:
          "Des voitures pour l'aéroport, un road trip sur la côte ou une excursion dans l'arrière-pays depuis Agadir et Tamraght.",
      },
      {
        title: 'Matériel de surf',
        description: 'Planches de surf et combinaisons des surf shops locaux, à la journée ou à la semaine.',
      },
      {
        title: 'Activités et services',
        description:
          'Activités, visites et services pratiques comme la consigne de bagages et de planches, selon les offres des partenaires.',
      },
    ],
    whyTitle: 'Pourquoi réserver avec RENTS.ma ?',
    why: [
      {
        title: 'Des loueurs locaux',
        description:
          'Chaque annonce vient d’un loueur ou d’un hôte installé sur place. Vous pouvez lui écrire sur WhatsApp avant de réserver.',
      },
      {
        title: 'Rien à payer en ligne',
        description:
          "Réservez en quelques minutes et payez le loueur à la prise en charge ou à la livraison. Annulation gratuite jusqu'à 24 heures avant.",
      },
      {
        title: 'Basés à Tamraght',
        description:
          'RENTS.ma est géré depuis Tamraght, près d’Agadir. Nous connaissons les spots, les routes et les besoins des surfeurs.',
      },
    ],
    imageAlt: 'Séjour surf sur la côte marocaine',
    partnerTitle: 'Vous louez des scooters, des voitures ou du matériel de surf ?',
    partnerText:
      'Ouvrez votre boutique sur RENTS.ma : ajoutez vos annonces avec photos et prix, et recevez les réservations des voyageurs à Tamraght, Taghazout et Agadir.',
    partnerCta: 'Créer un compte loueur',
  },
};

export const aboutStrings = (lang) => STRINGS[lang === 'fr' ? 'fr' : 'en'];
