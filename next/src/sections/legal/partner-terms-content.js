// Partner terms (rental, activity, tour and service companies listing on Rents.ma), English and French.
// Opened to activity, tour and service companies on 2026-12-05 (approved by the owner); same version.
// Choices approved by the owner (decisions 0-10, December 2026). Blanks filled by the owner on
// 2026-12-03 (ICE, registered office in Tamraght, price TTC). A value marked with double square
// brackets keeps the pages hidden (see PARTNER_TERMS_READY).
// When the text changes in a significant way, change PARTNER_TERMS_VERSION here and in
// laravel config/partners.php: partners are then asked to accept the new version.

export const PARTNER_TERMS_VERSION = '2026-12';

const ICE = '003730262000063';
const ADDRESS_FR = 'à Tamraght, Agadir 80023, Maroc';
const ADDRESS_EN = 'Tamraght, Agadir 80023, Morocco';
const VAT_FR = 'TTC';
const VAT_EN = 'including VAT';
const CONTACT = 'contact@rents.ma · +212 673-044836';

export const PARTNER_TERMS = {
  fr: {
    updated: `Version ${PARTNER_TERMS_VERSION}`,
    title: 'Conditions partenaires',
    intro:
      "Ces conditions s'appliquent aux sociétés de location, d'activités, d'excursions et de services qui publient leurs annonces sur Rents.ma. Elles complètent les conditions d'utilisation et la politique de confidentialité du site.",
    tocLabel: 'SOMMAIRE',
    sections: [
      {
        id: 'objet',
        title: '1. Objet',
        icon: 'solar:document-text-bold-duotone',
        blocks: [
          { p: `Rents.ma est exploité par RENTS SARL AU, ICE ${ICE}, dont le siège est situé ${ADDRESS_FR} (« Rents.ma »).` },
          { p: "Rents.ma met en relation des voyageurs (les « Clients ») avec des sociétés qui proposent des locations, des activités, des excursions ou des services (les « Partenaires » ; ces offres sont appelées les « Prestations »). Rents.ma n'est pas partie aux contrats de Prestation : chaque réservation est conclue directement entre le Partenaire et le Client." },
        ],
      },
      {
        id: 'verification',
        title: '2. Sociétés enregistrées uniquement',
        icon: 'solar:verified-check-bold-duotone',
        blocks: [
          { p: "Seules les sociétés légalement enregistrées au Maroc peuvent devenir Partenaires (SARL, SARL AU, SA, SNC, SCS ou succursale). Les particuliers et les auto-entrepreneurs ne sont pas acceptés." },
          {
            ul: [
              ['Informations', "raison sociale, forme juridique, numéro du registre de commerce, ICE, numéro de taxe professionnelle, nom et numéro de CIN ou de passeport du gérant."],
              ['Documents obligatoires', "extrait du registre de commerce (Modèle J de moins de 3 mois), attestation ICE, attestation de taxe professionnelle, CIN ou passeport du gérant."],
              ['Documents facultatifs', "autorisation de location de voitures, attestation d'assurance des véhicules ou attestation d'assurance responsabilité civile pour les activités, qui peuvent être demandées selon l'activité."],
            ],
          },
          { p: "Rents.ma vérifie ces documents avant la mise en ligne de la boutique. Rents.ma peut demander un nouveau document en indiquant le motif, ou refuser une demande. Seules les boutiques vérifiées sont publiées et affichent le badge « Société vérifiée »." },
          { p: "Le Partenaire garantit que ses informations et documents sont exacts et à jour, et informe Rents.ma de tout changement (forme juridique, gérant, radiation...)." },
        ],
      },
      {
        id: 'abonnement',
        title: '3. Abonnement',
        icon: 'solar:wallet-money-bold-duotone',
        blocks: [
          {
            ul: [
              ['Prix', `200 DH ${VAT_FR} par mois et par boutique, pour toutes les catégories et toutes les villes.`],
              ['Premier mois offert', "30 jours à compter de l'approbation de la boutique."],
              ['Paiement', "par virement bancaire, selon les coordonnées indiquées dans l'espace partenaire, ou en espèces. Le Partenaire envoie son justificatif depuis son espace partenaire. Chaque paiement confirmé prolonge l'abonnement du nombre de mois payés, à partir de sa date de fin, ou de la date du paiement si l'abonnement est déjà terminé. Une confirmation de paiement est envoyée par e-mail."],
              ['Rappels et délai', "Rents.ma envoie un rappel 7 jours puis 1 jour avant la fin de la période payée. Sans paiement, les annonces restent en ligne 7 jours de plus, puis sont masquées. Elles réapparaissent dès que le paiement est confirmé. Les réservations déjà faites sont conservées et doivent être honorées."],
              ['Remboursement', "Les périodes payées ne sont pas remboursables, sauf si Rents.ma ferme la boutique sans faute du Partenaire : la période payée restante est alors remboursée au prorata."],
              ['Changement de prix', "Rents.ma prévient le Partenaire par e-mail au moins 30 jours avant tout changement de prix. Le nouveau prix s'applique à la période suivante."],
              ['Commission', "Rents.ma ne prélève aucune commission sur les réservations."],
            ],
          },
        ],
      },
      {
        id: 'annonces',
        title: '4. Annonces',
        icon: 'solar:gallery-bold-duotone',
        blocks: [
          { p: "Le Partenaire publie des annonces exactes et honnêtes : description, photos réelles du véhicule, du matériel ou de l'activité proposés, prix en dirhams, conditions (caution, documents demandés, livraison) et disponibilités à jour. Il détient les droits sur les photos et textes publiés." },
          { p: "Le Partenaire est seul responsable de la conformité de son activité : autorisations, assurances, état et entretien des véhicules et du matériel, sécurité des activités proposées et obligations fiscales." },
          { p: "Sont interdits : les annonces trompeuses ou en double, les biens ou Prestations que le Partenaire ne peut pas proposer légalement, et l'utilisation des coordonnées d'un Client obtenues grâce à Rents.ma pour conclure avec lui de futures réservations en dehors de Rents.ma. Le Partenaire reste libre de proposer ses offres sur d'autres canaux." },
          { p: "Rents.ma peut suspendre une annonce non conforme en indiquant le motif au Partenaire." },
        ],
      },
      {
        id: 'reservations',
        title: '5. Réservations et Clients',
        icon: 'solar:calendar-mark-bold-duotone',
        blocks: [
          { p: "Le Partenaire honore les réservations reçues. Il ne les annule qu'en cas d'impossibilité réelle, le plus tôt possible et en indiquant le motif ; le Client est prévenu par e-mail." },
          { p: "Le Partenaire respecte la politique d'annulation proposée aux Clients : annulation gratuite jusqu'à 24 heures avant le début de la Prestation." },
          { p: "Le Client paie directement le Partenaire. Rents.ma ne perçoit ni ne détient aucun paiement de Prestation ni aucune caution. Le Partenaire remet un reçu au Client qui le demande." },
          { p: "Le Partenaire s'efforce de répondre aux messages des Clients sous 24 heures." },
          { p: "Les coordonnées des Clients servent uniquement à la réservation concernée et ne peuvent pas être utilisées à d'autres fins (prospection, revente)." },
        ],
      },
      {
        id: 'avis',
        title: '6. Avis',
        icon: 'solar:star-bold-duotone',
        blocks: [
          { p: "Les Clients peuvent publier un avis après la Prestation. Le Partenaire peut y répondre publiquement, mais ne peut ni modifier, ni masquer, ni supprimer un avis, ni proposer une contrepartie en échange d'un avis. Seul Rents.ma peut masquer un avis contraire à la loi ou manifestement abusif, sur signalement du Partenaire." },
        ],
      },
      {
        id: 'suspension',
        title: '7. Suspension et fin',
        icon: 'solar:shield-warning-bold-duotone',
        blocks: [
          { p: `Le Partenaire peut arrêter à tout moment, en ne renouvelant pas son abonnement ou en demandant la fermeture de sa boutique (${CONTACT}).` },
          { p: "Rents.ma peut suspendre une boutique ou un compte en cas de manquement grave ou répété à ces conditions (documents ou informations faux, annulations abusives, plaintes graves de Clients, fraude), en indiquant le motif par e-mail. Les réservations déjà faites restent dues aux Clients." },
          { p: "L'historique des réservations et des paiements est conservé pour les obligations légales et comptables, y compris après la fermeture d'une boutique." },
        ],
      },
      {
        id: 'responsabilite',
        title: '8. Responsabilité',
        icon: 'solar:hand-shake-bold-duotone',
        blocks: [
          { p: "Rents.ma fournit un service de mise en relation et de gestion des réservations. Rents.ma n'est pas responsable de l'exécution des Prestations, de l'état des biens loués ou du matériel fourni, ni des dommages ou accidents survenant pendant une Prestation, qui relèvent du Partenaire et du Client. Le Partenaire garantit Rents.ma contre toute réclamation liée à ses annonces ou à ses Prestations. Rents.ma fait ses meilleurs efforts pour assurer la disponibilité du site, sans pouvoir la garantir en continu." },
        ],
      },
      {
        id: 'donnees',
        title: '9. Données personnelles',
        icon: 'solar:lock-keyhole-bold-duotone',
        blocks: [
          { p: "Rents.ma traite les données des Partenaires conformément à sa politique de confidentialité et à la loi n° 09-08. Les documents de vérification sont stockés de manière privée : seuls le Partenaire et l'équipe Rents.ma peuvent les consulter. Les numéros de CIN ou de passeport, de taxe professionnelle, d'ICE et de registre de commerce ne sont jamais affichés publiquement. Ces documents sont conservés pendant la durée du partenariat, puis le temps exigé par la loi." },
          { p: "Le Partenaire traite les données de ses Clients de manière responsable, pour la seule exécution des Prestations." },
        ],
      },
      {
        id: 'modification',
        title: '10. Modification des conditions',
        icon: 'solar:pen-new-square-bold-duotone',
        blocks: [
          { p: "Rents.ma peut modifier ces conditions. Le Partenaire est prévenu par e-mail au moins 30 jours avant l'entrée en vigueur des changements importants, et invité à accepter la nouvelle version dans son espace partenaire." },
        ],
      },
      {
        id: 'droit',
        title: '11. Droit applicable',
        icon: 'solar:scale-bold-duotone',
        blocks: [
          { p: "Ces conditions sont régies par le droit marocain. Tout litige relève de la compétence exclusive des tribunaux compétents d'Agadir." },
          { p: `Contact : ${CONTACT}` },
        ],
      },
    ],
  },
  en: {
    updated: `Version ${PARTNER_TERMS_VERSION}`,
    title: 'Partner terms',
    intro:
      "These terms apply to rental, activity, tour and service companies that list on Rents.ma. They add to the site's terms of service and privacy policy.",
    tocLabel: 'CONTENTS',
    sections: [
      {
        id: 'purpose',
        title: '1. Purpose',
        icon: 'solar:document-text-bold-duotone',
        blocks: [
          { p: `Rents.ma is operated by RENTS SARL AU, ICE ${ICE}, registered office ${ADDRESS_EN} ("Rents.ma").` },
          { p: 'Rents.ma connects travellers ("Customers") with companies offering rentals, activities, tours or services ("Partners"; what they offer is called the "Offers"). Rents.ma is not a party to the contracts for the Offers: each booking is agreed directly between the Partner and the Customer.' },
        ],
      },
      {
        id: 'verification',
        title: '2. Registered companies only',
        icon: 'solar:verified-check-bold-duotone',
        blocks: [
          { p: 'Only companies legally registered in Morocco can become Partners (SARL, SARL AU, SA, SNC, SCS or branch). Individuals and auto-entrepreneurs are not accepted.' },
          {
            ul: [
              ['Details', "legal name, legal form, commercial register number, ICE, taxe professionnelle number, and the manager's name and ID card or passport number."],
              ['Required documents', "commercial register extract (Modèle J, under 3 months old), ICE certificate, taxe professionnelle certificate, manager's ID card or passport."],
              ['Optional documents', 'car rental authorization, vehicle insurance certificate or civil liability insurance certificate for activities, which may be requested depending on the activity.'],
            ],
          },
          { p: 'Rents.ma checks these documents before the store goes live. Rents.ma may ask for a new document, giving the reason, or refuse an application. Only verified stores are published and show the "Verified company" badge.' },
          { p: 'The Partner guarantees that its details and documents are accurate and up to date, and tells Rents.ma about any change (legal form, manager, deregistration...).' },
        ],
      },
      {
        id: 'subscription',
        title: '3. Subscription',
        icon: 'solar:wallet-money-bold-duotone',
        blocks: [
          {
            ul: [
              ['Price', `200 DH ${VAT_EN} per month and per store, for all categories and all cities.`],
              ['First month free', '30 days from the store\'s approval.'],
              ['Payment', "by bank transfer, using the details shown in the partner portal, or in cash. The Partner sends its receipt from the partner portal. Each confirmed payment extends the subscription by the months paid, from its end date, or from the payment date if the subscription has already ended. A payment confirmation is sent by email."],
              ['Reminders and grace period', 'Rents.ma sends a reminder 7 days and then 1 day before the paid period ends. Without payment, listings stay online 7 more days, then are hidden. They come back as soon as the payment is confirmed. Bookings already made are kept and must be honoured.'],
              ['Refunds', 'Paid periods are not refundable, unless Rents.ma closes the store without fault by the Partner: the remaining paid period is then refunded pro rata.'],
              ['Price changes', 'Rents.ma informs the Partner by email at least 30 days before any price change. The new price applies from the next period.'],
              ['Commission', 'Rents.ma takes no commission on bookings.'],
            ],
          },
        ],
      },
      {
        id: 'listings',
        title: '4. Listings',
        icon: 'solar:gallery-bold-duotone',
        blocks: [
          { p: 'The Partner publishes accurate and honest listings: description, real photos of the vehicle, equipment or activity offered, prices in dirhams, conditions (deposit, required documents, delivery) and up-to-date availability. It holds the rights to the photos and texts it publishes.' },
          { p: "The Partner alone is responsible for its activity's compliance: authorizations, insurance, condition and maintenance of vehicles and equipment, safety of the activities offered, and tax obligations." },
          { p: "Forbidden: misleading or duplicate listings, items or Offers the Partner cannot legally provide, and using a Customer's contact details obtained through Rents.ma to make future bookings with that Customer outside Rents.ma. The Partner remains free to promote its Offers on other channels." },
          { p: 'Rents.ma may suspend a non-compliant listing, telling the Partner why.' },
        ],
      },
      {
        id: 'bookings',
        title: '5. Bookings and Customers',
        icon: 'solar:calendar-mark-bold-duotone',
        blocks: [
          { p: 'The Partner honours the bookings it receives. It cancels only when truly unable to provide the Offer, as early as possible and giving the reason; the Customer is told by email.' },
          { p: 'The Partner follows the cancellation policy offered to Customers: free cancellation up to 24 hours before the Offer starts.' },
          { p: 'The Customer pays the Partner directly. Rents.ma neither receives nor holds any payment for the Offers or any deposit. The Partner gives a receipt to a Customer who asks for one.' },
          { p: 'The Partner aims to answer Customer messages within 24 hours.' },
          { p: "Customers' contact details are used only for the booking concerned and may not be used for any other purpose (marketing, resale)." },
        ],
      },
      {
        id: 'reviews',
        title: '6. Reviews',
        icon: 'solar:star-bold-duotone',
        blocks: [
          { p: 'Customers can post a review after their booking. The Partner may reply publicly, but may not edit, hide or delete a review, or offer anything in exchange for a review. Only Rents.ma may hide a review that is unlawful or clearly abusive, when the Partner reports it.' },
        ],
      },
      {
        id: 'suspension',
        title: '7. Suspension and ending',
        icon: 'solar:shield-warning-bold-duotone',
        blocks: [
          { p: `The Partner may stop at any time, by not renewing its subscription or by asking to close its store (${CONTACT}).` },
          { p: 'Rents.ma may suspend a store or an account for a serious or repeated breach of these terms (false documents or details, abusive cancellations, serious Customer complaints, fraud), giving the reason by email. Bookings already made remain owed to Customers.' },
          { p: 'Booking and payment history is kept for legal and accounting obligations, including after a store closes.' },
        ],
      },
      {
        id: 'liability',
        title: '8. Liability',
        icon: 'solar:hand-shake-bold-duotone',
        blocks: [
          { p: 'Rents.ma provides a matching and booking-management service. Rents.ma is not responsible for carrying out the Offers, the condition of rented items or equipment provided, or damage or accidents occurring during an Offer, which are matters for the Partner and the Customer. The Partner holds Rents.ma harmless from any claim related to its listings or Offers. Rents.ma does its best to keep the site available, without being able to guarantee it at all times.' },
        ],
      },
      {
        id: 'data',
        title: '9. Personal data',
        icon: 'solar:lock-keyhole-bold-duotone',
        blocks: [
          { p: "Rents.ma processes Partners' data in line with its privacy policy and Law 09-08. Verification documents are stored privately: only the Partner and the Rents.ma team can view them. ID card or passport, taxe professionnelle, ICE and commercial register numbers are never shown publicly. These documents are kept for as long as the partnership lasts, then for the time required by law." },
          { p: "The Partner handles its Customers' data responsibly, only to carry out the Offers." },
        ],
      },
      {
        id: 'changes',
        title: '10. Changes to these terms',
        icon: 'solar:pen-new-square-bold-duotone',
        blocks: [
          { p: 'Rents.ma may change these terms. The Partner is told by email at least 30 days before significant changes take effect, and asked to accept the new version in the partner portal.' },
        ],
      },
      {
        id: 'law',
        title: '11. Governing law',
        icon: 'solar:scale-bold-duotone',
        blocks: [
          { p: 'These terms are governed by Moroccan law. Any dispute falls under the exclusive jurisdiction of the competent courts of Agadir.' },
          { p: `Contact: ${CONTACT}` },
        ],
      },
    ],
  },
};

/** False while a ⟦blank⟧ remains: the pages show "coming soon" instead of an unfinished text. */
export const PARTNER_TERMS_READY = !JSON.stringify(PARTNER_TERMS).includes('⟦');
