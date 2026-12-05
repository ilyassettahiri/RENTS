// Texts of the "Become a partner" page (/partners, /fr/partners).
// DRAFT: to be approved by the owner before going live.
// The price, the free month and the grace days come from the API (admin.rents.ma > Settings,
// see partners-terms.js); the values below are used only if the API can't be reached.

export const DEFAULT_TERMS = { price: 200, trial_days: 30, grace_days: 7 };

export const REGISTER_URL = 'https://accounts.rents.ma/auth/register';

const buildStrings = ({ price: PRICE, trial_days: TRIAL_DAYS, grace_days: GRACE_DAYS }) => ({
  en: {
    heroOverline: 'For rental, activity and tour companies',
    heroSecondary: 'See pricing',
    heroPoints: ['Registered companies only', 'No commission on your bookings', 'Customers pay you directly'],
    heroCardTitle: 'Your store on RENTS.ma',
    heroCardBadge: 'Verified company',
    whoCategories: ['Scooters & motorcycles', 'Cars', 'Bikes', 'Surf gear', 'Boats', 'Villas & apartments', 'Airport transfers', 'Tours & activities', 'Luggage & board storage'],
    crumbHome: 'Home',
    whoEligible: 'Registered companies in Morocco only (SARL, SARL AU, SA…): rental agencies, activity and tour operators, service providers. Individuals and auto-entrepreneurs cannot list.',
    whoWhat: 'What you can list',
    metaTitle: 'Become a partner – List your rentals and activities on RENTS.ma',
    metaDescription: `Registered companies in Morocco: list your rentals, activities and tours on RENTS.ma and get bookings from travellers. ${PRICE} DH a month, first month free.`,
    breadcrumb: 'Become a partner',
    heroTitle: 'List your rentals and activities on RENTS.ma',
    heroText:
      'Travellers in Tamraght, Taghazout, Agadir and across Morocco book scooters, cars, surf gear, tours and activities on RENTS.ma. Put your offers in front of them.',
    heroCta: 'Create my store account',
    heroNote: `First month free, then ${PRICE} DH per month.`,

    benefitsTitle: 'What you get',
    benefits: [
      { title: 'Bookings from travellers', text: 'Tourists find your listings by city and category, check your prices and availability, and book online in a few minutes.' },
      { title: 'Your own store page', text: 'All your listings on one page with your photos, prices, reviews and contact details, in French and English, with the Verified company badge travellers look for.' },
      { title: 'A store app to run your bookings', text: 'Bookings, calendar, customers, manual bookings for walk-ins and WhatsApp, reviews and email notifications, from your phone or computer.' },
      { title: 'Paid directly to you', text: 'Customers pay you directly, at pickup or on site. You stay in control of your prices, your offers and your customers.' },
    ],

    stepsTitle: 'How it works',
    steps: [
      { title: 'Create your account', text: 'Sign up as a company in a minute.' },
      { title: 'Verify your company', text: "Enter your company details and upload 4 documents: commercial register extract (Modèle J), ICE certificate, taxe professionnelle certificate and your manager's ID. They stay private." },
      { title: 'We check your documents', text: 'Usually within 24 hours. Meanwhile, you can already add your listings and photos.' },
      { title: 'Go live', text: 'Once approved, your listings appear on RENTS.ma with the Verified company badge, and your free month starts.' },
    ],

    pricingTitle: 'One simple price',
    termsLink: 'Read the partner terms',
    pricingPrice: `${PRICE} DH`,
    pricingPer: 'per month',
    pricingPoints: [
      `First month free (${TRIAL_DAYS} days from approval)`,
      'All categories and all cities included',
      'Pay by bank transfer and send the receipt from your store app, or in cash',
      `Reminder emails before each renewal, and ${GRACE_DAYS} extra days if a payment is late`,
    ],
    pricingCta: 'Start my free month',

    whoTitle: 'Who can join',
    whoText:
      'Registered companies in Morocco only (SARL, SARL AU, SA…): rental agencies, activity and tour operators, service providers. Individuals and auto-entrepreneurs cannot list. Scooters and motorcycles, cars, bikes, surf gear, boats, villas and apartments, airport transfers, tours, activities and services such as luggage or board storage.',

    faqTitle: 'Questions',
    faqs: [
      { q: 'Do I need a registered business?', a: "Yes. RENTS.ma only works with registered companies, so travellers can book with confidence. You upload your commercial register extract, ICE and taxe professionnelle certificates and your manager's ID; we check them before your store goes live. They are never shown publicly." },
      { q: 'How do customers pay?', a: 'Customers pay you directly, at pickup or on site. RENTS.ma does not handle the payment.' },
      { q: 'Can I offer weekly or monthly rates?', a: 'Yes. Next to your price per day, you can set a lower price per day from 7 days and from 30 days. Bookings use the right rate automatically, and travellers see it on your listing.' },
      { q: 'How do I pay the subscription?', a: 'By bank transfer to RENTS SARL AU (the details are in your store app), then send the receipt from Store > Subscription. We confirm it and your month is extended. Cash is also accepted.' },
      { q: 'How long does approval take?', a: 'Usually less than 24 hours after you send your documents. You receive an email as soon as your store is approved, or if a document needs to be replaced.' },
      { q: 'What happens if I stop paying?', a: `You get reminders before the end of each month. After ${GRACE_DAYS} extra days without payment, your listings are hidden from RENTS.ma (bookings already made are kept). They come back as soon as your payment is recorded.` },
      { q: 'Can I list in several cities and categories?', a: `Yes, the ${PRICE} DH subscription covers all categories and all cities.` },
    ],

    finalTitle: 'Ready to get more bookings?',
    finalText: 'Create your store account now: your first month is free.',
  },

  fr: {
    heroOverline: "Pour les sociétés de location, d'activités et d'excursions",
    heroSecondary: 'Voir le tarif',
    heroPoints: ['Sociétés immatriculées uniquement', 'Aucune commission sur vos réservations', 'Les clients vous paient directement'],
    heroCardTitle: 'Votre boutique sur RENTS.ma',
    heroCardBadge: 'Société vérifiée',
    whoCategories: ['Scooters et motos', 'Voitures', 'Vélos', 'Matériel de surf', 'Bateaux', 'Villas et appartements', 'Transferts aéroport', 'Excursions et activités', 'Consigne bagages et planches'],
    crumbHome: 'Accueil',
    whoEligible: "Uniquement les sociétés enregistrées au Maroc (SARL, SARL AU, SA…)\u00a0: agences de location, prestataires d'activités et d'excursions, services. Les particuliers et les auto-entrepreneurs ne peuvent pas publier.",
    whoWhat: 'Ce que vous pouvez proposer',
    metaTitle: 'Devenir partenaire – Proposez vos locations et activités sur RENTS.ma',
    metaDescription: `Sociétés enregistrées au Maroc\u00a0: publiez vos locations et activités sur RENTS.ma et recevez des réservations de voyageurs. ${PRICE} DH par mois, 1er mois offert.`,
    breadcrumb: 'Devenir partenaire',
    heroTitle: 'Proposez vos locations et activités sur RENTS.ma',
    heroText:
      'Les voyageurs à Tamraght, Taghazout, Agadir et partout au Maroc réservent scooters, voitures, matériel de surf, excursions et activités sur RENTS.ma. Mettez vos offres sous leurs yeux.',
    heroCta: 'Créer mon compte partenaire',
    heroNote: `Premier mois offert, puis ${PRICE} DH par mois.`,

    benefitsTitle: 'Ce que vous obtenez',
    benefits: [
      { title: 'Des réservations de voyageurs', text: 'Les touristes trouvent vos annonces par ville et par catégorie, consultent vos prix et disponibilités, et réservent en ligne en quelques minutes.' },
      { title: 'Votre propre page boutique', text: 'Toutes vos annonces sur une seule page, avec vos photos, vos prix, vos avis et vos coordonnées, en français et en anglais, avec le badge Société vérifiée que recherchent les voyageurs.' },
      { title: 'Une application pour gérer vos réservations', text: 'Réservations, calendrier, clients, réservations manuelles pour les clients sur place et WhatsApp, avis et notifications par e-mail, depuis votre téléphone ou votre ordinateur.' },
      { title: 'Payé directement à vous', text: 'Les clients vous paient directement, à la prise en charge ou sur place. Vous gardez la main sur vos prix, vos offres et vos clients.' },
    ],

    stepsTitle: 'Comment ça marche',
    steps: [
      { title: 'Créez votre compte', text: 'Inscrivez-vous en tant que société en une minute.' },
      { title: 'Vérifiez votre société', text: "Renseignez les informations de votre société et envoyez 4 documents\u00a0: extrait du registre de commerce (Modèle J), attestation ICE, attestation de taxe professionnelle et pièce d'identité du gérant. Ils restent privés." },
      { title: 'Nous vérifions vos documents', text: 'En général sous 24 heures. En attendant, vous pouvez déjà ajouter vos annonces et vos photos.' },
      { title: 'Mise en ligne', text: 'Une fois approuvée, vos annonces apparaissent sur RENTS.ma avec le badge Société vérifiée, et votre mois offert commence.' },
    ],

    pricingTitle: 'Un seul prix, simple',
    termsLink: 'Lire les conditions partenaires',
    pricingPrice: `${PRICE} DH`,
    pricingPer: 'par mois',
    pricingPoints: [
      `Premier mois offert (${TRIAL_DAYS} jours à partir de l'approbation)`,
      'Toutes les catégories et toutes les villes incluses',
      'Paiement par virement, avec le justificatif envoyé depuis votre espace partenaire, ou en espèces',
      `E-mails de rappel avant chaque renouvellement, et ${GRACE_DAYS} jours de plus en cas de retard de paiement`,
    ],
    pricingCta: 'Commencer mon mois offert',

    whoTitle: 'Qui peut nous rejoindre',
    whoText:
      "Uniquement les sociétés enregistrées au Maroc (SARL, SARL AU, SA…)\u00a0: agences de location, prestataires d'activités et d'excursions, services. Les particuliers et les auto-entrepreneurs ne peuvent pas publier. Scooters et motos, voitures, vélos, matériel de surf, bateaux, villas et appartements, transferts aéroport, excursions, activités et services comme la consigne de bagages ou de planches.",

    faqTitle: 'Questions fréquentes',
    faqs: [
      { q: 'Faut-il une entreprise enregistrée\u00a0?', a: "Oui. RENTS.ma travaille uniquement avec des sociétés enregistrées, pour que les voyageurs réservent en toute confiance. Vous envoyez votre extrait du registre de commerce, vos attestations ICE et de taxe professionnelle et la pièce d'identité du gérant\u00a0; nous les vérifions avant la mise en ligne. Ils ne sont jamais affichés publiquement." },
      { q: 'Comment les clients paient-ils\u00a0?', a: 'Les clients vous paient directement, à la prise en charge ou sur place. RENTS.ma ne gère pas le paiement.' },
      { q: 'Puis-je proposer des tarifs à la semaine ou au mois\u00a0?', a: 'Oui. En plus de votre prix par jour, vous pouvez indiquer un prix par jour plus bas à partir de 7 jours et à partir de 30 jours. Les réservations utilisent automatiquement le bon tarif, et les voyageurs le voient sur votre annonce.' },
      { q: "Comment payer l'abonnement\u00a0?", a: 'Par virement à RENTS SARL AU (les coordonnées sont dans votre espace partenaire), puis envoyez le justificatif depuis Boutique > Abonnement. Nous le confirmons et votre mois est prolongé. Le paiement en espèces est aussi accepté.' },
      { q: "Combien de temps prend l'approbation\u00a0?", a: "En général moins de 24 heures après l'envoi de vos documents. Vous recevez un e-mail dès que votre boutique est approuvée, ou si un document doit être remplacé." },
      { q: "Que se passe-t-il si j'arrête de payer\u00a0?", a: `Vous recevez des rappels avant la fin de chaque mois. Après ${GRACE_DAYS} jours supplémentaires sans paiement, vos annonces sont masquées sur RENTS.ma (les réservations déjà faites sont conservées). Elles reviennent dès l'enregistrement de votre paiement.` },
      { q: 'Puis-je proposer des annonces dans plusieurs villes et catégories\u00a0?', a: `Oui, l'abonnement à ${PRICE} DH couvre toutes les catégories et toutes les villes.` },
    ],

    finalTitle: 'Prêt à recevoir plus de réservations\u00a0?',
    finalText: 'Créez votre compte partenaire maintenant\u00a0: le premier mois est offert.',
  },
});

export function partnersStrings(lang = 'en', terms = DEFAULT_TERMS) {
  return buildStrings({ ...DEFAULT_TERMS, ...terms })[lang === 'fr' ? 'fr' : 'en'];
}
