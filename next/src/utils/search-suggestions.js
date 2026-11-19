// Suggestions for the rental search boxes (home, city and category pages): a rental type leads to
// its category page. The boxes had empty suggestion lists, so typing showed nothing useful.
// Keys are what the visitor sees; values are the category keys the searches already use.
const EN = {
  'Scooter & motorcycle': 'motorcycles',
  Car: 'cars',
  'Surfboard & surf gear': 'surf',
  Bicycle: 'bicycles',
  Villa: 'villas',
  Apartment: 'apartments',
  Riad: 'riads',
  Boat: 'boats',
  'Airport taxi': 'airport-taxis',
  'Transport & transfers': 'transportation',
  'Camper van': 'caravans',
};

const FR = {
  'Scooter & moto': 'motorcycles',
  Voiture: 'cars',
  'Planche & matériel de surf': 'surf',
  Vélo: 'bicycles',
  Villa: 'villas',
  Appartement: 'apartments',
  Riad: 'riads',
  Bateau: 'boats',
  'Taxi aéroport': 'airport-taxis',
  'Transport & transferts': 'transportation',
  'Camping-car': 'caravans',
};

export function rentalSuggestions(lang) {
  return lang === 'fr' ? FR : EN;
}

// A picked suggestion is a category, not words to find in titles
export function isRentalSuggestion(keyword) {
  return Boolean(keyword) && (keyword in EN || keyword in FR);
}
