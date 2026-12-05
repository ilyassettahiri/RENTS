// Built-in help centre answers, shown when no FAQs have been entered in the admin (the live help
// centre showed "No questions found"). Same shape as the /faqs API response, so the page and its
// FAQPage schema work unchanged. Only policies the site already states elsewhere are used here.
// As soon as FAQs exist in the admin, those are shown instead.

const subject = (id, name) => ({ id, type: 'faqsubjects', attributes: { name, picture: '' } });

const faq = (id, subjectId, question, answer) => ({
  id,
  type: 'faqs',
  attributes: { question, answer },
  relationships: { faqsubject: { data: { type: 'faqsubjects', id: subjectId } } },
});

export const DEFAULT_HELP_FAQS = {
  faqsubjects: [
    subject('booking', 'Booking & payment'),
    subject('cancellation', 'Cancellation'),
    subject('pickup', 'Pickup & documents'),
    subject('account', 'Account & support'),
    subject('partners', 'For partners'),
  ],
  faqs: [
    faq(
      'book-how',
      'booking',
      'How do I book a scooter, car or surfboard?',
      'Open the listing, choose your pickup and return dates, then press Book Now and fill in your details. The provider receives your booking and you get a confirmation email.'
    ),
    faq(
      'pay-when',
      'booking',
      'Do I pay online?',
      'No. Nothing is paid online on RENTS.ma. You pay the company at pickup or delivery, or on site for activities, in cash or as agreed with them.'
    ),
    faq(
      'price',
      'booking',
      'How is the price calculated?',
      'Each listing shows its price per day (or per week or month when the provider sets it). The booking form shows the number of days and the total before you book.'
    ),
    faq(
      'cancel-free',
      'cancellation',
      'Can I cancel my booking?',
      'Yes, free of charge until 24 hours before pickup, from your account (My reservations). After that, contact the provider directly.'
    ),
    faq(
      'cancel-provider',
      'cancellation',
      'What happens if the provider cancels?',
      'You receive an email and the booking shows as cancelled in your account. You can then book another listing for the same dates.'
    ),
    faq(
      'delivery',
      'pickup',
      'Can the rental be delivered to my accommodation?',
      'Many providers deliver to your hotel, riad or rental. Delivery terms are shown on each listing, and you can message the provider on WhatsApp before booking.'
    ),
    faq(
      'documents',
      'pickup',
      'What documents do I need?',
      'Usually an ID card or passport, and a driving licence for vehicles. The exact requirements (age, licence, deposit) are given on each listing.'
    ),
    faq(
      'guest',
      'account',
      'I booked without an account. How do I see my booking?',
      'Your booking is linked to your email. Use "Set your password" on the sign-in page with that email, then sign in to see and manage your reservations.'
    ),
    faq(
      'contact',
      'account',
      'How can I contact RENTS.ma?',
      'Write to contact@rents.ma, call +212 673-044836, or message us on WhatsApp from the Contact page. For a booking, you can also contact the provider directly from the listing.'
    ),
    faq(
      'list-rentals',
      'partners',
      'I rent out scooters, cars or surf gear. How do I join?',
      'Create a seller account at accounts.rents.ma, add your shop and your listings with photos and prices, and manage bookings from your dashboard.'
    ),
  ],
};

// French version for /fr/faqs (same answers). The FAQs entered in the admin are in English, so
// the French help centre always uses these.
export const DEFAULT_HELP_FAQS_FR = {
  faqsubjects: [
    subject('booking', 'Réservation et paiement'),
    subject('cancellation', 'Annulation'),
    subject('pickup', 'Prise en charge et documents'),
    subject('account', 'Compte et assistance'),
    subject('partners', 'Pour les partenaires'),
  ],
  faqs: [
    faq(
      'book-how',
      'booking',
      'Comment réserver un scooter, une voiture ou une planche de surf ?',
      "Ouvrez l'annonce, choisissez vos dates de prise en charge et de retour, appuyez sur Réserver puis renseignez vos coordonnées. Le loueur reçoit votre réservation et vous recevez un e-mail de confirmation."
    ),
    faq(
      'pay-when',
      'booking',
      'Est-ce que je paie en ligne ?',
      "Non. Rien n'est payé en ligne sur RENTS.ma. Vous payez la société à la prise en charge ou à la livraison, ou sur place pour les activités, en espèces ou selon ce que vous convenez avec elle."
    ),
    faq(
      'price',
      'booking',
      'Comment le prix est-il calculé ?',
      "Chaque annonce indique son prix par jour (ou par semaine ou par mois si le loueur le propose). Le formulaire de réservation affiche le nombre de jours et le total avant de réserver."
    ),
    faq(
      'cancel-free',
      'cancellation',
      'Puis-je annuler ma réservation ?',
      "Oui, gratuitement jusqu'à 24 heures avant la prise en charge, depuis votre compte (rubrique Réservations). Ensuite, contactez directement le prestataire."
    ),
    faq(
      'cancel-provider',
      'cancellation',
      'Que se passe-t-il si le prestataire annule ?',
      'Vous recevez un e-mail et la réservation apparaît comme annulée dans votre compte. Vous pouvez alors réserver une autre annonce pour les mêmes dates.'
    ),
    faq(
      'delivery',
      'pickup',
      'La location peut-elle être livrée à mon logement ?',
      "Beaucoup de loueurs livrent à votre hôtel, riad ou location. Les conditions de livraison sont indiquées sur chaque annonce, et vous pouvez écrire au loueur sur WhatsApp avant de réserver."
    ),
    faq(
      'documents',
      'pickup',
      'Quels documents dois-je fournir ?',
      "En général une carte d'identité ou un passeport, et un permis de conduire pour les véhicules. Les conditions exactes (âge, permis, caution) sont indiquées sur chaque annonce."
    ),
    faq(
      'guest',
      'account',
      "J'ai réservé sans compte. Comment voir ma réservation ?",
      "Votre réservation est liée à votre e-mail. Utilisez « Créez votre mot de passe » sur la page de connexion avec cet e-mail, puis connectez-vous pour voir et gérer vos réservations."
    ),
    faq(
      'contact',
      'account',
      'Comment contacter RENTS.ma ?',
      "Écrivez à contact@rents.ma, appelez le +212 673-044836 ou envoyez-nous un message WhatsApp depuis la page Contact. Pour une réservation, vous pouvez aussi contacter le prestataire directement depuis l'annonce."
    ),
    faq(
      'list-rentals',
      'partners',
      'Je loue des scooters, des voitures ou du matériel de surf. Comment rejoindre RENTS.ma ?',
      'Créez un compte vendeur sur accounts.rents.ma, ajoutez votre boutique et vos annonces avec photos et prix, puis gérez vos réservations depuis votre tableau de bord.'
    ),
  ],
};
