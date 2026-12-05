// Shared SEO helpers for the city, category and listing pages.
// Used by /en (and later /fr) so URLs, labels and rules stay the same everywhere.

export const SITE_URL = 'https://rents.ma';

const LISTING_IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || 'https://cdn.rents.ma/storage/listingsmall/';
const STATIC_IMAGE_URL = process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL || 'https://cdn.rents.ma/front';

// Cities that always have a page (same list as next-sitemap.config.js).
// Other city slugs only get a page if they have listings; otherwise 404.
export const KNOWN_CITIES = [
  'marrakech',
  'agadir',
  'casablanca',
  'fes',
  'tangier',
  'rabat',
  'taghazout',
  'tamraght',
  'essaouira',
  'chefchaouen',
  'merzouga',
  'ouarzazate',
  'errachidia',
  'dakhla',
  'imsouane',
  'morocco',
];

// Category pages use the singular slug in the URL (/en/tamraght/car-rentals),
// listing pages and the API use the plural (/en/tamraght/cars/<listing>).
// label = English (singular, "Car Rentals"), fr = French (plural, "Location de voitures").
export const CATEGORIES = {
  motorcycle: { plural: 'motorcycles', label: 'Motorcycle & Scooter', fr: 'scooters et motos' },
  scooter: { plural: 'scooters', label: 'Scooter', fr: 'scooters' },
  car: { plural: 'cars', label: 'Car', fr: 'voitures' },
  surf: { plural: 'surf', label: 'Surf Gear', fr: 'matériel de surf' },
  bicycle: { plural: 'bicycles', label: 'Bicycle', fr: 'vélos' },
  // Not a rental: "Transferts aéroport" / "Airport transfers" in headings (it read "Location de
  // taxis aéroport" and "Airport Taxi Rentals"), and its own FAQ (no licence, priced per trip).
  'airport-taxi': {
    plural: 'airport-taxis',
    label: 'Airport Taxi',
    fr: 'taxis aéroport',
    frHeading: 'Transferts aéroport',
    enHeading: 'Airport Transfers',
    enPhrase: 'Airport transfers',
    faqKind: 'transfer',
  },
  transportation: { plural: 'transportation', label: 'Transportation', fr: 'transport' },
  boat: { plural: 'boats', label: 'Boat', fr: 'bateaux' },
  villa: { plural: 'villas', label: 'Villa', fr: 'villas' },
  apartment: { plural: 'apartments', label: 'Apartment', fr: 'appartements' },
  riad: { plural: 'riads', label: 'Riad', fr: 'riads' },
  caravan: { plural: 'caravans', label: 'Caravan', fr: 'camping-cars' },
};

// Category heading: "Location de voitures" / "Car Rentals" ("Car rentals" with sentence = true),
// or the category's own wording (airport transfers).
export function categoryHeading(config = {}, lang = 'en', sentence = false) {
  if (lang === 'fr') return config.frHeading || `Location de ${config.fr}`;
  if (sentence) return config.enPhrase || `${config.label} rentals`;
  return config.enHeading || `${config.label} Rentals`;
}

// "cars" -> "car"
export const PLURAL_TO_SINGULAR = Object.fromEntries(
  Object.entries(CATEGORIES).map(([singular, { plural }]) => [plural, singular])
);

// Categories that live under their own section instead of /<city>/<category>/.
const SECTION_CATEGORIES = ['services', 'tours', 'activities'];

// "tamraght" -> "Tamraght", "airport-taxi" -> "Airport Taxi"
export function formatLabel(slug = '') {
  if (slug === 'morocco') return 'Morocco';
  return String(slug)
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// City name for French pages: "morocco" -> "Maroc", others like formatLabel.
export function formatLabelFr(slug = '') {
  if (slug === 'morocco') return 'Maroc';
  return formatLabel(slug);
}

// "à Tamraght" but "au Maroc".
export function inCityFr(slug = '') {
  return slug === 'morocco' ? 'au Maroc' : `à ${formatLabelFr(slug)}`;
}

// Rental unit in French: "Day" -> "jour", "Week" -> "semaine"…
export function perFr(per = 'day', category = '') {
  // Airport taxis / transport per trip: "trajet" ("sortie" is an outing), as on the site's cards
  if (String(per).toLowerCase() === 'trip' && ['airport-taxis', 'transportation'].includes(category)) {
    return 'trajet';
  }
  // Same words as the site's cards (see unitKey): "visite" only for guided tours
  const units = {
    day: 'jour', 'half day': 'demi-journée', night: 'nuit', week: 'semaine', month: 'mois', year: 'année',
    hour: 'heure', person: 'personne', meal: 'repas', excursion: 'excursion',
    tour: category === 'tours' ? 'visite' : 'sortie', trip: 'sortie',
  };
  return units[String(per).toLowerCase()] || 'jour';
}

// Seller texts are mostly English, so French pages showed English search snippets.
export function isLikelyFrench(text = '') {
  const words = ` ${String(text).toLowerCase()} `;
  const hits = [' le ', ' la ', ' les ', ' des ', ' et ', ' pour ', ' avec ', ' vous ', ' une ', ' du ']
    .filter((w) => words.includes(w)).length;
  return hits >= 3;
}

// Titles are short, so isLikelyFrench (3 common words) misses them: look for French rental words.
const FRENCH_TITLE = /(\blocation\b|\blouer\b|\bvoitures?\b|\bplanches?\b|\bmatériel\b|\bexcursions?\b|\bvisites?\b|\bsorties?\b|\bcours\b|\bjournée\b|\bavec\b|\bpour\b|\sà\s)/i;

// French page title. Seller titles are mostly English, so French search results showed
// "Car Rental with Surf Rack in Tamraght | RENTS.ma". Lead with the French category and city
// (what French visitors search for) and keep the seller's title after it:
// "Location de voitures à Tamraght – Car Rental with Surf Rack… | RENTS.ma".
export function frenchTitle(sellerTitle = '', lead = '') {
  const own = String(sellerTitle).trim();
  if (!own) return `${lead} | RENTS.ma`;
  if (!lead || FRENCH_TITLE.test(own)) return `${own} | RENTS.ma`;
  return `${lead} – ${own} | RENTS.ma`;
}

// English page title, the mirror of frenchTitle: a seller title written in French made the
// English page's title the same as the French page's (SEO check of the sitemap, 2026-12-04).
// "Location de Moto à Agadir…" -> "Motorcycle & Scooter Rentals in Agadir – Location de Moto à Agadir… | RENTS.ma".
export function englishTitle(sellerTitle = '', lead = '') {
  const own = String(sellerTitle).trim();
  if (!own) return `${lead} | RENTS.ma`;
  if (!lead || !FRENCH_TITLE.test(own)) return `${own} | RENTS.ma`;
  return `${lead} – ${own} | RENTS.ma`;
}

// French meta description: the seller's text when it reads as French, otherwise
// "<lead> : 100 MAD / jour. Partenaire local vérifié. Réservation en ligne, paiement au loueur sur place."
export function frenchSnippet({ attributes = {}, lead }) {
  const seller = attributes.meta_description?.trim() || stripHtml(attributes.description || '');
  if (seller && isLikelyFrench(seller)) return metaDescription(seller);
  const price = Number(attributes.price);
  const priceText = price > 0 ? ` : ${Math.round(price)} MAD / ${perFr(attributes.per, attributes.category)}` : '';
  // The seller's title keeps each snippet unique: without it up to 22 listings of the same
  // category, city and price shared one description (SEO check of the sitemap, 2026-12-01).
  const own = stripHtml(attributes.title || '').trim().replace(/[\s.,;:!–-]+$/, '');
  const short = own.length > 55 ? `${own.slice(0, 54).replace(/[\s,;:/–-]+\S*$/, '')}…` : own;
  const titleText = short ? ` – ${short}${short.endsWith('…') ? '' : '.'}` : '.';
  return metaDescription(
    `${lead}${priceText}${titleText} Partenaire local vérifié, réservation en ligne, paiement sur place.`
  );
}

export function isKnownCity(city) {
  return KNOWN_CITIES.includes(city);
}

// Path of a category page: /en/tamraght/car-rentals
export function categoryPath(city, singular, lang = 'en') {
  return `/${lang}/${city}/${singular}-rentals`;
}

// Categories that have no detail page on the site yet (no route), so they can't be linked.
const CATEGORIES_WITHOUT_PAGE = ['excursions'];

export function hasDetailPage(listing) {
  return Boolean(listing?.url && listing?.city) && !CATEGORIES_WITHOUT_PAGE.includes(listing?.category);
}

// Where a /<lang>/<city>/<category>/<url> address really lives when the category has its own
// section (services, tours, activities), or null for rental categories. Excursions have no detail
// page: the city's tours page, as on the listing cards. A real service opened at the rental-style
// address crashed the page (500) instead of showing it.
export function sectionListingRedirect({ category, city, url }, lang = 'en') {
  if (category === 'excursions') return `/${lang}/tours/${city}`;
  if (SECTION_CATEGORIES.includes(category)) return `/${lang}/${category}/${city}/${url}`;
  return null;
}

// A listing's city as it appears in addresses: "Tamraght" -> "tamraght", "Sidi Ifni" -> "sidi-ifni".
export function citySlug(name) {
  return String(name || '').trim().toLowerCase().replace(/\s+/g, '-');
}

// Path of a listing page, same rules as the listing cards (listing-item.js).
export function listingPath({ category, city, url }, lang = 'en') {
  if (SECTION_CATEGORIES.includes(category)) {
    return `/${lang}/${category}/${city}/${url}`;
  }
  return `/${lang}/${city}/${category}/${url}`;
}

// Full image URL for a listing picture ("motorcycles/x.webp" or "/images/x.jpg").
// Full-size listing photos live in listinglarge/ (the gallery uses them). The detail pages put
// them under the listingsmall/ address, which returned 404 for every photo after the first.
const LISTING_LARGE_IMAGE_URL =
  process.env.NEXT_PUBLIC_IMAGE_LISTING_LARGE || 'https://cdn.rents.ma/storage/listinglarge/';

export function listingLargeImageUrl(picture) {
  if (!picture) return null;
  if (/^https?:\/\//.test(picture)) return picture;
  return `${LISTING_LARGE_IMAGE_URL.replace(/\/$/, '')}/${String(picture).replace(/^\//, '')}`;
}

// Slug for canonical / og:url / hreflang: the record's real url when the address only differs by
// case (/fr/store/Scooters-Tamraght answered 200 with its own canonical, a duplicate for Google),
// else the address as given (accented / encoded slugs are left alone).
export function canonicalSlug(paramUrl = '', realUrl = '') {
  const real = String(realUrl || '');
  return real && real !== paramUrl && real.toLowerCase() === String(paramUrl).toLowerCase() ? real : paramUrl;
}

// Large twin of a small listing photo: ".../cars/x_abc123small.webp" -> listinglarge ".../cars/x_abc123.webp"
// (checked on the CDN for real listings). null when the name doesn't follow that pattern.
export function largeFromSmall(picture) {
  const path = String(picture || '').replace(/^\//, '');
  if (!/small\.webp$/.test(path) || /^https?:\/\//.test(path)) return null;
  return listingLargeImageUrl(path.replace(/small\.webp$/, '.webp'));
}

// Image for link previews (WhatsApp, Facebook, X): the first gallery photo in the large size
// (700px, ~130 KB), else the cover thumbnail. It used the 500px thumbnail, which gave small
// previews; the extra-large size (~540 KB) is too heavy for WhatsApp previews.
export function shareImageUrl(attributes = {}) {
  return listingLargeImageUrl(attributes.images?.[0]?.picture) || listingImageUrl(attributes.picture);
}

export function listingImageUrl(picture) {
  if (!picture) return null;
  if (/^https?:\/\//.test(picture)) return picture;
  return `${LISTING_IMAGE_URL.replace(/\/$/, '')}/${String(picture).replace(/^\//, '')}`;
}

// Full image URL for a store picture or profile ("/images/x.jpg"), same base as store-hero.js.
export function storeImageUrl(picture) {
  if (!picture) return null;
  if (/^https?:\/\//.test(picture)) return picture;
  const base = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || 'https://cdn.rents.ma/storage';
  return `${base.replace(/\/$/, '')}/${String(picture).replace(/^\//, '')}`;
}

// Wide cover image for a category ("motorcycles" -> .../categoriescover/motorcycles.jpg).
export function categoryCoverUrl(plural = 'motorcycles') {
  return `${STATIC_IMAGE_URL.replace(/\/$/, '')}/categoriescover/${plural}.jpg`;
}

// Plain text from HTML descriptions.
export function stripHtml(htmlText = '') {
  return String(htmlText)
    .replace(/<\/?[^>]+(>|$)/g, ' ')
    .replace(/\s+/g, ' ')
    // Removed tags left "mobility ." / "word ," ("<strong>mobility</strong>."). Only before . , )
    // so French spacing before : ; ! ? stays.
    .replace(/ ([.,)])/g, '$1')
    .trim();
}

// Meta description for search results: Google shows about 155-160 characters, so longer text
// is cut at a word boundary with "…" (seller descriptions of 180+ characters were cut mid-sentence
// by Google, and the fallback cut the description mid-word at 160).
export function metaDescription(text = '', max = 158) {
  const clean = stripHtml(text);
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-–]+$/, '')}…`;
}

// JSON for <script type="application/ld+json">. "<" is escaped so text from
// listings can never close the script tag.
export function toJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

// Server-only secret sent to Laravel so requests from this Next.js server get a higher
// rate limit (all server-side rendering comes from one IP). Set API_SERVER_KEY in the
// Next.js server env and the same value in Laravel's .env. Never prefix it with NEXT_PUBLIC_.
function serverKeyHeader() {
  const key = process.env.API_SERVER_KEY;
  return key ? { 'X-Rents-Server-Key': key } : {};
}

// GET from the Laravel API with the same caching rules used across the site:
// logged-in users get fresh data, public visitors get a cached copy.
// Returns { ok, status, data }:
//   ok=true  -> the API answered (200 with data, or 404 = "not found / no results")
//   ok=false -> temporary problem (rate limit 429, server error 5xx, network): data is unknown
// Next.js only caches 200 answers, so a temporary error is never stored.
// Categories that have at least one published listing: { all: ['motorcycles', ...],
// byCity: { tamraght: [...] } }. The home, city and category pages offered 12 categories, 7 of
// them empty (villas, riads, boats...), each leading to "0 results". null when the index can't be
// read: the pages then show every category, as before.
export async function getListedCategories() {
  const { data } = await fetchApi('/cancelleds', undefined, 3600);
  const listings = data?.listings;
  if (!Array.isArray(listings) || !listings.length) return null;
  const all = new Set();
  const byCity = {};
  listings.forEach((item) => {
    const category = item?.attributes?.category;
    const city = String(item?.attributes?.city || '').trim().toLowerCase().replace(/\s+/g, '-');
    if (!category) return;
    all.add(category);
    if (city) (byCity[city] = byCity[city] || new Set()).add(category);
  });
  return {
    all: [...all],
    // Number of live listings (home stats show it while there are few companies)
    total: listings.length,
    byCity: Object.fromEntries(Object.entries(byCity).map(([city, set]) => [city, [...set]])),
  };
}

// Keeps the categories that have listings (all of them when unknown). `keep` stays in the list
// even if empty (the category of the page being viewed).
export function onlyListedCategories(categories, listed, keep) {
  if (!Array.isArray(listed) || !listed.length) return categories;
  return categories.filter(({ value }) => listed.includes(value) || value === keep);
}

export async function fetchApi(path, authToken, revalidate = 3600) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...serverKeyHeader(),
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
      ...(authToken ? { cache: 'no-store' } : { next: { revalidate } }),
    });
    if (!response.ok) {
      if (response.status !== 404) {
        console.error(`API request failed: ${path} (${response.status})`);
      }
      return { ok: response.status === 404, status: response.status, data: null };
    }
    return { ok: true, status: response.status, data: await response.json() };
  } catch (error) {
    console.error(`API request failed: ${path}`, error);
    return { ok: false, status: 0, data: null };
  }
}

// Same as fetchApi, but a temporary problem (rate limit, server error, network) throws,
// so Next.js answers with a 500 error page. Google retries a 500 later; a 404 would make it
// drop the page. Use this for pages whose content comes from the API (listings, stores, posts,
// city and category pages). Call notFound() only when the API really says "not found".
export async function fetchApiOrThrow(path, authToken, revalidate = 3600) {
  const result = await fetchApi(path, authToken, revalidate);
  if (!result.ok) {
    throw new Error(`Temporary API error (${result.status || 'network'}) for ${path}`);
  }
  return result;
}

// Robots value for pages with no listings: kept out of Google, links still followed.
export const EMPTY_PAGE_ROBOTS = { index: false, follow: true };

// Keep only the fields a listing card (listing-item.js) shows. Server pages pass their data to
// the browser inside the page, so the full API response made the homepage heavier: every photo
// carried a long repeated alt text, plus fields no card uses. Use only where the page shows cards
// and nothing else: category pages filter and sort on more fields (fuel, seats, date…).
const CARD_FIELDS = [
  'title', 'price', 'currency', 'per', 'city', 'id', 'phone', 'category', 'url',
  'averageRating', 'totalReviews', 'is_favorited', 'saves',
];

export function slimListingsForCards(items = []) {
  return items.map(({ type, id, attributes = {} }) => ({
    type,
    id,
    attributes: {
      ...Object.fromEntries(CARD_FIELDS.filter((k) => k in attributes).map((k) => [k, attributes[k]])),
      images: (attributes.images || []).map(({ picturesmall }) => ({ picturesmall })),
      // The company shown on the card (name and, when the API sends it, the verified badge)
      ...(attributes.seller?.name && {
        seller: { name: attributes.seller.name, ...(attributes.seller.verified !== undefined && { verified: !!attributes.seller.verified }) },
      }),
    },
  }));
}

// The API writes photo alt texts in English: "<title> - <category> for rent in <city> - RENTS.ma".
// On French pages, rewrite that pattern in French; anything else is returned unchanged.
export function localizeAltText(alt = '', lang = 'en') {
  if (!alt) return alt;
  const match = alt.match(/^(.*) - ([a-z-]+) for rent in (.+) - RENTS\.ma$/);
  if (!match) return alt;
  const [, title, category, city] = match;
  if (lang !== 'fr') {
    // "activities for rent in tamraght" read oddly: activities and excursions are not rentals
    const SECTION_EN = { activities: 'activity', tours: 'excursion', services: 'service' };
    if (!SECTION_EN[category]) return alt;
    const cityName = city.charAt(0).toUpperCase() + city.slice(1);
    return `${title} - ${SECTION_EN[category]} in ${cityName} - RENTS.ma`;
  }
  const where = inCityFr(citySlug(city));
  // Activities, excursions and services are not rentals ("location de activities" before)
  const SECTION_FR = { activities: 'activité', tours: 'excursion', services: 'service' };
  if (SECTION_FR[category]) return `${title} - ${SECTION_FR[category]} ${where} - RENTS.ma`;
  const categoryFr = CATEGORIES[PLURAL_TO_SINGULAR[category]]?.fr || category;
  return `${title} - location de ${categoryFr} ${where} - RENTS.ma`;
}

// Offer.priceValidUntil for listing JSON-LD: Google flags offers without it (all 270 product
// pages, 2026-12-01). Sellers can change prices at any time, so a rolling date: 31 December of
// next year, recomputed each time the page is rebuilt.
export function offerValidUntil(now = new Date()) {
  return `${now.getUTCFullYear() + 1}-12-31`;
}
