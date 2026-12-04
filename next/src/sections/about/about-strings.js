// About page texts. The page gets its language as a prop (/about is English, /fr/about French).
//
// The texts only state what the site really does: registered companies only, their documents
// checked by the team before their store goes live (see the admin verification panel), reviews
// only from real bookings, nothing paid online. No invented numbers: the key figures come from the
// API (getMarketplaceStats) and are hidden when unknown.
const STRINGS = {
  en: {
    crumbHome: 'Home',
    crumb: 'About',
    overline: 'About RENTS.ma',
    title: 'The trusted way to rent in Morocco',
    intro:
      'RENTS.ma is a marketplace for travellers visiting Morocco. Scooters, cars, surf gear and activities, offered only by registered companies that our team has checked. Book online in a few minutes and pay the company at pickup.',
    ctaBrowse: 'Browse rentals',
    ctaPartner: 'For rental companies',
    missionOverline: 'Why we built it',
    missionTitle: 'Renting abroad should feel safe',
    mission: [
      'Renting a scooter or a car in a new country often means a phone number on a flyer, no contract and no idea who you are dealing with.',
      'We started RENTS.ma in Tamraght, near Agadir, to change that: one place where every offer comes from a real, registered company, with clear prices, real reviews and someone to turn to if something goes wrong.',
    ],
    missionPoints: ['Registered companies only', 'Clear prices, nothing to pay online', 'Reviews from real bookings', 'A team based in Morocco'],
    verifyOverline: 'Trust & safety',
    verifyTitle: 'How we check every company',
    verifySubtitle: 'A store goes live on RENTS.ma only after these steps.',
    verify: [
      {
        title: 'Registered business',
        description: 'Only companies registered in Morocco (SARL, SA…) can open a store. Individuals cannot.',
      },
      {
        title: 'Documents reviewed',
        description:
          'Our team reviews the company documents: commercial register (RC), ICE, professional tax and the manager’s ID.',
      },
      {
        title: 'Approved by our team',
        description: 'The store and its listings are published only once every required document is approved.',
      },
      {
        title: 'Followed after booking',
        description:
          'Only travellers who booked can leave a review, and every listing has a link to report a problem to us.',
      },
    ],
    offerTitle: 'What you can book',
    offerSubtitle: 'Everything you need to get around and enjoy Morocco.',
    offers: [
      {
        title: 'Scooters & motorbikes',
        description: 'Surf scooters with board racks and motorbikes, often delivered to your accommodation.',
        href: '/morocco/motorcycle-rentals',
      },
      {
        title: 'Cars',
        description: 'Cars for the airport run, road trips along the coast or day trips inland.',
        href: '/morocco/car-rentals',
      },
      {
        title: 'Surf gear',
        description: 'Surfboards and wetsuits from local surf shops, by the day or by the week.',
        href: '/morocco/surf-rentals',
      },
      {
        title: 'Activities & services',
        description: 'Activities, tours and practical services such as luggage and board storage.',
        href: '/activities',
      },
    ],
    whyTitle: 'Why travellers book with RENTS.ma',
    why: [
      {
        title: 'Verified companies',
        description:
          'Every listing belongs to a registered company checked by our team. You can message them on WhatsApp before booking.',
      },
      {
        title: 'Nothing to pay online',
        description:
          'Book in a few minutes and pay the company at pickup. Free cancellation up to 24 hours before pickup.',
      },
      {
        title: 'Local team in Tamraght',
        description:
          'RENTS.ma is run from Tamraght, near Agadir. We know the spots, the roads and what travellers need.',
      },
    ],
    imageAlt: 'Surf trip on the Moroccan coast',
    helpTitle: 'Questions? We are here to help.',
    helpText: 'Read the answers to common questions or write to our team.',
    helpFaq: 'Read the FAQ',
    helpContact: 'Contact us',
  },
  fr: {
    crumbHome: 'Accueil',
    crumb: 'À propos',
    overline: 'À propos de RENTS.ma',
    title: 'La façon sûre de louer au Maroc',
    intro:
      "RENTS.ma est une marketplace pour les voyageurs au Maroc. Scooters, voitures, matériel de surf et activités, proposés uniquement par des sociétés immatriculées et vérifiées par notre équipe. Réservez en ligne en quelques minutes et payez la société à la prise en charge.",
    ctaBrowse: 'Voir les locations',
    ctaPartner: 'Pour les sociétés de location',
    missionOverline: 'Pourquoi RENTS.ma',
    missionTitle: "Louer à l'étranger doit être rassurant",
    mission: [
      "Louer un scooter ou une voiture dans un pays qu'on ne connaît pas, c'est souvent un numéro sur un flyer, pas de contrat et aucune idée de qui est en face.",
      "Nous avons créé RENTS.ma à Tamraght, près d'Agadir, pour changer cela\u00a0: un seul endroit où chaque offre vient d'une vraie société immatriculée, avec des prix clairs, de vrais avis et une équipe vers qui se tourner en cas de problème.",
    ],
    missionPoints: [
      'Sociétés immatriculées uniquement',
      'Prix clairs, rien à payer en ligne',
      'Avis issus de vraies réservations',
      'Une équipe basée au Maroc',
    ],
    verifyOverline: 'Confiance et sécurité',
    verifyTitle: 'Comment nous vérifions chaque société',
    verifySubtitle: 'Une boutique est publiée sur RENTS.ma seulement après ces étapes.',
    verify: [
      {
        title: 'Société immatriculée',
        description: 'Seules les sociétés immatriculées au Maroc (SARL, SA…) peuvent ouvrir une boutique. Pas les particuliers.',
      },
      {
        title: 'Documents examinés',
        description:
          'Notre équipe examine les documents de la société\u00a0: registre de commerce (RC), ICE, taxe professionnelle et pièce d’identité du gérant.',
      },
      {
        title: 'Validée par notre équipe',
        description: 'La boutique et ses annonces sont publiées seulement quand tous les documents requis sont validés.',
      },
      {
        title: 'Suivi après la réservation',
        description:
          'Seuls les voyageurs qui ont réservé peuvent laisser un avis, et chaque annonce permet de nous signaler un problème.',
      },
    ],
    offerTitle: 'Ce que vous pouvez réserver',
    offerSubtitle: 'Tout pour vous déplacer et profiter du Maroc.',
    offers: [
      {
        title: 'Scooters et motos',
        description: 'Scooters avec porte-planche et motos, souvent livrés à votre logement.',
        href: '/morocco/motorcycle-rentals',
      },
      {
        title: 'Voitures',
        description: "Des voitures pour l'aéroport, un road trip sur la côte ou une excursion dans l'arrière-pays.",
        href: '/morocco/car-rentals',
      },
      {
        title: 'Matériel de surf',
        description: 'Planches de surf et combinaisons des surf shops locaux, à la journée ou à la semaine.',
        href: '/morocco/surf-rentals',
      },
      {
        title: 'Activités et services',
        description: 'Activités, excursions et services pratiques comme la consigne de bagages et de planches.',
        href: '/activities',
      },
    ],
    whyTitle: 'Pourquoi les voyageurs réservent avec RENTS.ma',
    why: [
      {
        title: 'Sociétés vérifiées',
        description:
          'Chaque annonce appartient à une société immatriculée vérifiée par notre équipe. Vous pouvez lui écrire sur WhatsApp avant de réserver.',
      },
      {
        title: 'Rien à payer en ligne',
        description:
          "Réservez en quelques minutes et payez la société à la prise en charge. Annulation gratuite jusqu'à 24 heures avant.",
      },
      {
        title: 'Une équipe locale à Tamraght',
        description:
          'RENTS.ma est géré depuis Tamraght, près d’Agadir. Nous connaissons les spots, les routes et les besoins des voyageurs.',
      },
    ],
    imageAlt: 'Séjour surf sur la côte marocaine',
    helpTitle: 'Des questions\u00a0? Nous sommes là pour vous aider.',
    helpText: 'Consultez les réponses aux questions fréquentes ou écrivez à notre équipe.',
    helpFaq: 'Lire la FAQ',
    helpContact: 'Nous contacter',
  },
};

export const aboutStrings = (lang) => STRINGS[lang === 'fr' ? 'fr' : 'en'];
