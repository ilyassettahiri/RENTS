// Suggestions for the rental search boxes (home, city and category pages): a rental type leads to
// its category page. The boxes had empty suggestion lists, so typing showed nothing useful.
// Keys are what the visitor sees; values are the category keys the searches already use.
// Values starting with "section:" are other parts of the site (activities, tours, services): the
// home search only looks through rentals, so "quad" or "chameau" found nothing although there are
// quad and camel trips under Activities.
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
  'Activities & experiences': 'section:activities',
  'Excursions & tours': 'section:tours',
  'Luggage & surfboard storage': 'section:services',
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
  'Activités & expériences': 'section:activities',
  'Excursions & visites': 'section:tours',
  'Consigne bagages & planches': 'section:services',
};

// Other words visitors type for each suggestion (English and French, without accents).
const ALIASES = {
  motorcycles: ['scooter', 'moto', 'motorbike', 'motorcycle', 'moped', 'mobylette'],
  cars: ['car', 'voiture', 'auto', '4x4', 'jeep', 'suv', 'rent a car'],
  surf: ['surf', 'planche', 'board', 'surfboard', 'softboard', 'wetsuit', 'combinaison'],
  bicycles: ['bike', 'bicycle', 'velo', 'vtt', 'ebike', 'cycling'],
  villas: ['villa', 'house', 'maison'],
  apartments: ['apartment', 'appartement', 'flat', 'studio', 'logement'],
  riads: ['riad'],
  boats: ['boat', 'bateau', 'fishing', 'peche'],
  'airport-taxis': ['taxi', 'airport', 'aeroport', 'navette', 'shuttle'],
  transportation: ['transfer', 'transfert', 'transport', 'chauffeur', 'driver', 'navette'],
  caravans: ['camper', 'campervan', 'van', 'camping', 'fourgon'],
  'section:activities': [
    'activity', 'activities', 'activite', 'quad', 'buggy', 'camel', 'chameau', 'dromadaire',
    'surf lesson', 'cours de surf', 'yoga', 'balloon', 'montgolfiere', 'paragliding', 'parapente',
    'jet ski', 'horse', 'cheval', 'sandboard', 'hammam', 'cooking', 'cuisine', 'things to do',
  ],
  'section:tours': [
    'excursion', 'tour', 'visite', 'day trip', 'paradise valley', 'vallee du paradis', 'essaouira',
    'marrakech', 'sahara', 'desert',
  ],
  'section:services': [
    'luggage', 'bagage', 'storage', 'stockage', 'consigne', 'locker', 'casier',
  ],
};

// Lowercase, without accents ("aéroport" and "aeroport" are the same search).
export function normalizeSearch(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

// Words a typed text can match for a suggestion label (its own words plus its aliases).
function aliasesFor(label) {
  const value = EN[label] || FR[label];
  return value ? ALIASES[value] || [] : [];
}

// Does the typed text match this suggestion? Ignores accents; also matches the aliases above
// ("quad" -> Activities, "taxi" -> Airport taxi). Works for any label list: other search boxes
// just get the accent-insensitive match on their own labels.
export function matchesSuggestion(label, typed) {
  const query = normalizeSearch(typed);
  if (!query) return true;
  if (normalizeSearch(label).includes(query)) return true;
  return aliasesFor(label).some(
    (alias) => alias.startsWith(query) || (alias.length >= 3 && query.includes(alias))
  );
}

export function rentalSuggestions(lang) {
  return lang === 'fr' ? FR : EN;
}

// A picked suggestion is a category, not words to find in titles
export function isRentalSuggestion(keyword) {
  return Boolean(keyword) && (keyword in EN || keyword in FR);
}

// Link for a picked suggestion that is another part of the site (activities, tours, services),
// or null for a rental type. The typed word is not passed on: listing titles are mostly in
// English, so a search for "quad", "chameau" or "bagage" there found nothing.
export function sectionSearchHref({ suggestion, location, lang }) {
  const value = EN[suggestion] || FR[suggestion];
  if (!value?.startsWith('section:')) return null;

  const section = value.slice('section:'.length);
  const city = location && location !== 'morocco' ? `/${location}` : '';
  return `/${lang}/${section}${city}`;
}

// Hint under a suggestion (an English key for t()): rental types and the other sections differ.
const SECTION_HINTS = {
  'section:activities': 'See all activities',
  'section:tours': 'See all excursions',
  'section:services': 'See all luggage storage',
};

export function suggestionHint(label) {
  return SECTION_HINTS[EN[label] || FR[label]] || 'See all rentals of this type';
}
