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

// Filler words in typed searches ("location de voiture", "rent a car", "planches de surf").
const FILLER = new Set([
  'location', 'locations', 'louer', 'loue', 'rent', 'rental', 'rentals', 'renting', 'hire', 'hiring',
  'a', 'an', 'the', 'for', 'to', 'in', 'with', 'and', 'cheap', 'best',
  'de', 'des', 'du', 'd', 'la', 'le', 'les', 'l', 'un', 'une', 'en', 'au', 'aux', 'et', 'avec', 'pas', 'cher',
]);
// Tour aliases that are places: typed alone they are a place, not "excursions".
const PLACES = new Set(['marrakech', 'essaouira', 'sahara', 'desert', 'paradise valley', 'vallee du paradis']);

const singular = (word) => (word.length > 3 ? word.replace(/(s|x)$/, '') : word);

// The suggestion a typed search clearly means, or null. "voiture", "location de voiture",
// "planches de surf" -> the car / surf suggestion: typed without picking a suggestion they were
// looked up word for word in the (mostly English) listing texts, so "voiture" found 2 scooters
// and no car, and "planche de surf" found nothing. Every word has to point to the same single
// suggestion ("scooter 125cc" or "voiture agadir" stay a word search).
export function suggestionForTypedText(typed, labels) {
  const query = normalizeSearch(typed);
  if (!query) return null;

  const exact = labels.find((label) => normalizeSearch(label) === query);
  if (exact) return exact;

  const words = query.split(/[^a-z0-9]+/).filter((w) => w && !FILLER.has(w)).map(singular);
  if (!words.length) return null;
  const phrase = words.join(' ');

  const matches = (withOwnWords) => labels.filter((label) => {
    const aliases = aliasesFor(label).filter((alias) => !PLACES.has(alias));
    const ownWords = withOwnWords
      ? normalizeSearch(label).split(/[^a-z0-9]+/).filter((w) => w && !FILLER.has(w)).map(singular)
      : [];
    const single = new Set([...aliases.filter((alias) => !alias.includes(' ')).map(singular), ...ownWords]);
    if (aliases.some((alias) => alias.includes(' ') && normalizeSearch(alias) === phrase)) return true;
    return words.every((w) => single.has(w));
  });

  // The alias lists first: label words are shared ("car" is in "Camping-car", "surfboard" in
  // "Luggage & surfboard storage")
  const byAlias = matches(false);
  if (byAlias.length === 1) return byAlias[0];
  const found = byAlias.length ? byAlias : matches(true);

  return found.length === 1 ? found[0] : null;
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

// ----------------------------------------------------------------------
// Search box on the Activities, Tours and Services pages. Their "Category" lists were left over
// from the template (restaurant cuisines, home services such as plumbing) and led to addresses
// that don't exist (/en/activities/morocco/italian: 404). They now offer the site's real sections
// and rental types (those with listings), like the home page, and lead to pages that exist.

const SECTION_OPTIONS = [
  { value: 'activities', label: 'Activities' },
  { value: 'tours', label: 'Tours' },
  { value: 'services', label: 'Services' },
];
const RENTAL_OPTIONS = [
  { value: 'motorcycles', label: 'Motorcycles' },
  { value: 'cars', label: 'Cars' },
  { value: 'surf', label: 'Surf' },
  { value: 'bicycles', label: 'Bicycles' },
  { value: 'boats', label: 'Boats' },
  { value: 'villas', label: 'Villas' },
  { value: 'apartments', label: 'Apartments' },
  { value: 'riads', label: 'Riads' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'caravans', label: 'Caravans' },
];
const RENTAL_SINGULAR = {
  motorcycles: 'motorcycle', cars: 'car', surf: 'surf', bicycles: 'bicycle', boats: 'boat', villas: 'villa',
  apartments: 'apartment', riads: 'riad', transportation: 'transportation', 'airport-taxis': 'airport-taxi',
  caravans: 'caravan',
};

/** Options for the "Category" field: sections first, then rental types; only those with listings. */
export function sectionSearchCategories(t, listed) {
  const has = (value) => !Array.isArray(listed) || !listed.length || listed.includes(value);
  return [...SECTION_OPTIONS, ...RENTAL_OPTIONS].filter(({ value }) => has(value)).map(({ value, label }) => ({ value, label: t(label) }));
}

/**
 * Where the search box goes from a section page (currentSection: 'activities' | 'tours' |
 * 'services'): a picked section or rental type, else the current section; in the chosen city.
 */
export function sectionPageSearchHref({ searchLocation, searchCategories, searchKeyword, lang, currentSection }) {
  const location = searchLocation || 'morocco';
  const fromSuggestion = sectionSearchHref({ suggestion: searchKeyword, location, lang });
  if (fromSuggestion) return fromSuggestion;

  const words = searchKeyword && !isRentalSuggestion(searchKeyword) ? `?searchKeyword=${encodeURIComponent(searchKeyword)}` : '';
  const suggested = EN[searchKeyword] || FR[searchKeyword];
  const category = searchCategories || (suggested && !suggested.startsWith('section:') ? suggested : '');

  if (RENTAL_SINGULAR[category]) return `/${lang}/${location}/${RENTAL_SINGULAR[category]}-rentals${words}`;
  const section = SECTION_OPTIONS.some((o) => o.value === category) ? category : currentSection;
  return `/${lang}/${section}${location !== 'morocco' ? `/${location}` : ''}${words}`;
}
