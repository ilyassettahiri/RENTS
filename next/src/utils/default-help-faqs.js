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
    subject('partners', 'For rental partners'),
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
      'No. Nothing is paid online on RENTS.ma. You pay the provider at pickup or delivery, in cash or as agreed with them.'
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
