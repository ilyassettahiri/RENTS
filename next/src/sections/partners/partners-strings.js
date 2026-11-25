// Texts of the "Become a partner" page (/partners, /fr/partners).
// DRAFT: to be approved by the owner before going live.
// The price, the free month and the grace days come from the API (admin.rents.ma > Settings,
// see partners-terms.js); the values below are used only if the API can't be reached.

export const DEFAULT_TERMS = { price: 200, trial_days: 30, grace_days: 7 };

export const REGISTER_URL = 'https://accounts.rents.ma/auth/register';

const buildStrings = ({ price: PRICE, trial_days: TRIAL_DAYS, grace_days: GRACE_DAYS }) => ({
  en: {
    metaTitle: 'Become a partner – List your rentals on RENTS.ma',
    metaDescription: `Rental companies in Morocco: list your scooters, cars, surf gear, tours and activities on RENTS.ma and get bookings from travellers. ${PRICE} DH per month, first month free.`,
    breadcrumb: 'Become a partner',
    heroTitle: 'List your rentals on RENTS.ma',
    heroText:
      'Travellers in Tamraght, Taghazout, Agadir and across Morocco book scooters, cars, surf gear, tours and activities on RENTS.ma. Put your fleet in front of them.',
    heroCta: 'Create my store account',
    heroNote: `First month free, then ${PRICE} DH per month.`,

    benefitsTitle: 'What you get',
    benefits: [
      { title: 'Bookings from travellers', text: 'Tourists find your listings by city and category, check your prices and availability, and book online in a few minutes.' },
      { title: 'Your own store page', text: 'All your listings on one page with your photos, prices, reviews and contact details, in French and English.' },
      { title: 'A store app to run your rentals', text: 'Bookings, calendar, customers, manual bookings for walk-ins and WhatsApp, reviews and email notifications, from your phone or computer.' },
      { title: 'Paid directly to you', text: 'Customers pay you at pickup. You stay in control of your prices, your vehicles and your customers.' },
    ],

    stepsTitle: 'How it works',
    steps: [
      { title: 'Create your account', text: 'Sign up as a rental company in a minute.' },
      { title: 'Fill in your store', text: 'Name, city, contact details, your patente or ICE number and your CIN or passport.' },
      { title: 'We check your store', text: 'Every company is checked before going live, usually within 24 hours. Meanwhile, you can already add your listings and photos.' },
      { title: 'Go live', text: `Once approved, your listings appear on RENTS.ma and your free month starts.` },
    ],

    pricingTitle: 'One simple price',
    pricingPrice: `${PRICE} DH`,
    pricingPer: 'per month',
    pricingPoints: [
      `First month free (${TRIAL_DAYS} days from approval)`,
      'All categories and all cities included',
      'Pay by bank transfer or in cash',
      `Reminder emails before each renewal, and ${GRACE_DAYS} extra days if a payment is late`,
    ],
    pricingCta: 'Start my free month',

    whoTitle: 'Who can join',
    whoText:
      'Registered rental companies in Morocco (patente or ICE): scooters and motorcycles, cars, bikes, surf gear, boats, villas and apartments, airport transfers, tours, activities and services such as luggage or board storage.',

    faqTitle: 'Questions',
    faqs: [
      { q: 'Do I need a registered business?', a: 'Yes. We ask for your patente or ICE number and your CIN or passport, so travellers can book with confidence.' },
      { q: 'How do customers pay?', a: 'Customers pay you directly, at pickup. RENTS.ma does not handle the rental payment.' },
      { q: 'How long does approval take?', a: 'Usually less than 24 hours. You receive an email as soon as your store is approved, or if something needs to be completed.' },
      { q: 'What happens if I stop paying?', a: `You get reminders before the end of each month. After ${GRACE_DAYS} extra days without payment, your listings are hidden from RENTS.ma (bookings already made are kept). They come back as soon as your payment is recorded.` },
      { q: 'Can I list in several cities and categories?', a: `Yes, the ${PRICE} DH subscription covers all categories and all cities.` },
    ],

    finalTitle: 'Ready to get more bookings?',
    finalText: 'Create your store account now: your first month is free.',
  },

  fr: {
    metaTitle: 'Devenir partenaire – Proposez vos locations sur RENTS.ma',
    metaDescription: `Loueurs au Maroc : proposez vos scooters, voitures, matériel de surf, excursions et activités sur RENTS.ma et recevez des réservations de voyageurs. ${PRICE} DH par mois, premier mois offert.`,
    breadcrumb: 'Devenir partenaire',
    heroTitle: 'Proposez vos locations sur RENTS.ma',
    heroText:
      'Les voyageurs à Tamraght, Taghazout, Agadir et partout au Maroc réservent scooters, voitures, matériel de surf, excursions et activités sur RENTS.ma. Mettez votre flotte sous leurs yeux.',
    heroCta: 'Créer mon compte loueur',
    heroNote: `Premier mois offert, puis ${PRICE} DH par mois.`,

    benefitsTitle: 'Ce que vous obtenez',
    benefits: [
      { title: 'Des réservations de voyageurs', text: 'Les touristes trouvent vos annonces par ville et par catégorie, consultent vos prix et disponibilités, et réservent en ligne en quelques minutes.' },
      { title: 'Votre propre page boutique', text: 'Toutes vos annonces sur une seule page, avec vos photos, vos prix, vos avis et vos coordonnées, en français et en anglais.' },
      { title: 'Une application pour gérer vos locations', text: 'Réservations, calendrier, clients, réservations manuelles pour les clients sur place et WhatsApp, avis et notifications par e-mail, depuis votre téléphone ou votre ordinateur.' },
      { title: 'Payé directement à vous', text: 'Les clients vous paient à la prise en charge. Vous gardez la main sur vos prix, vos véhicules et vos clients.' },
    ],

    stepsTitle: 'Comment ça marche',
    steps: [
      { title: 'Créez votre compte', text: 'Inscrivez-vous en tant que loueur en une minute.' },
      { title: 'Complétez votre boutique', text: 'Nom, ville, coordonnées, votre numéro de patente ou ICE et votre CIN ou passeport.' },
      { title: 'Nous vérifions votre boutique', text: 'Chaque entreprise est vérifiée avant sa mise en ligne, généralement sous 24 heures. En attendant, vous pouvez déjà ajouter vos annonces et vos photos.' },
      { title: 'Mise en ligne', text: 'Une fois approuvée, vos annonces apparaissent sur RENTS.ma et votre mois offert commence.' },
    ],

    pricingTitle: 'Un seul prix, simple',
    pricingPrice: `${PRICE} DH`,
    pricingPer: 'par mois',
    pricingPoints: [
      `Premier mois offert (${TRIAL_DAYS} jours à partir de l'approbation)`,
      'Toutes les catégories et toutes les villes incluses',
      'Paiement par virement bancaire ou en espèces',
      `E-mails de rappel avant chaque renouvellement, et ${GRACE_DAYS} jours de plus en cas de retard de paiement`,
    ],
    pricingCta: 'Commencer mon mois offert',

    whoTitle: 'Qui peut nous rejoindre',
    whoText:
      "Les entreprises de location enregistrées au Maroc (patente ou ICE) : scooters et motos, voitures, vélos, matériel de surf, bateaux, villas et appartements, transferts aéroport, excursions, activités et services comme la consigne de bagages ou de planches.",

    faqTitle: 'Questions fréquentes',
    faqs: [
      { q: 'Faut-il une entreprise enregistrée ?', a: 'Oui. Nous demandons votre numéro de patente ou ICE et votre CIN ou passeport, pour que les voyageurs réservent en toute confiance.' },
      { q: 'Comment les clients paient-ils ?', a: 'Les clients vous paient directement, à la prise en charge. RENTS.ma ne gère pas le paiement de la location.' },
      { q: "Combien de temps prend l'approbation ?", a: 'Généralement moins de 24 heures. Vous recevez un e-mail dès que votre boutique est approuvée, ou si un élément doit être complété.' },
      { q: "Que se passe-t-il si j'arrête de payer ?", a: `Vous recevez des rappels avant la fin de chaque mois. Après ${GRACE_DAYS} jours supplémentaires sans paiement, vos annonces sont masquées sur RENTS.ma (les réservations déjà faites sont conservées). Elles reviennent dès l'enregistrement de votre paiement.` },
      { q: 'Puis-je proposer des annonces dans plusieurs villes et catégories ?', a: `Oui, l'abonnement à ${PRICE} DH couvre toutes les catégories et toutes les villes.` },
    ],

    finalTitle: 'Prêt à recevoir plus de réservations ?',
    finalText: 'Créez votre compte loueur maintenant : le premier mois est offert.',
  },
});

export function partnersStrings(lang = 'en', terms = DEFAULT_TERMS) {
  return buildStrings({ ...DEFAULT_TERMS, ...terms })[lang === 'fr' ? 'fr' : 'en'];
}
