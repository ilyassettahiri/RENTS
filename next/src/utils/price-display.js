// Prices are stored in MAD and paid to the provider in MAD at pickup. They used to be shown only
// in USD (en) or EUR (fr) at a fixed 0.10 rate, so "10 € / jour" was really 100 MAD in cash.
// Now MAD comes first and the visitor's currency is a guide: "100 MAD (≈ 9 €)".
//
// The guide amount on the site now follows the visitor's choice (€ £ $) with rates set in admin
// Settings: see src/context/currency.js (useGuidePrice). formatGuide below is the old fixed version,
// kept for anything that can't use the hook.
const GUIDE = {
  en: { currency: 'USD', rate: 0.1, locale: 'en-US' },
  fr: { currency: 'EUR', rate: 0.092, locale: 'fr-FR' },
};

const langKey = (lang) => (lang === 'fr' ? 'fr' : 'en');

// "100 MAD", "1,250 MAD" (en) / "1 250 MAD" (fr). Other currencies are shown as stored.
export function formatMad(amount, lang = 'en', currency = 'MAD') {
  const value = Number(amount) || 0;
  const { locale } = GUIDE[langKey(lang)];
  const number = new Intl.NumberFormat(locale, {
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
  return `${number} ${currency || 'MAD'}`;
}

// "≈ $10" (en) / "≈ 9 €" (fr). Empty for non-MAD prices or zero.
export function formatGuide(amount, lang = 'en', currency = 'MAD') {
  const value = Number(amount) || 0;
  if (!value || (currency && currency !== 'MAD')) return '';
  const guide = GUIDE[langKey(lang)];
  const converted = value * guide.rate;
  const formatted = new Intl.NumberFormat(guide.locale, {
    style: 'currency',
    currency: guide.currency,
    maximumFractionDigits: converted >= 2 ? 0 : 1,
    minimumFractionDigits: 0,
  }).format(converted);
  return `≈ ${formatted}`;
}

// Unit after a price, always lowercase: "/ heure", "/ hour" (the translations mix "jour" and
// "Heure", "day" and "Hour", so prices read "200 MAD / Heure" next to "100 MAD / jour").
export function priceUnit(label = '') {
  return String(label).toLocaleLowerCase();
}

// Prices per hour, tour or trip (horse rides, sandboarding trips, airport transfers) are for one
// booking on one date, not per day: they were multiplied by the number of days like scooters,
// so a 200 MAD airport transfer showed 1,400 MAD with a 7-day range carried over from browsing.
// Same rule in the API (ReservationFrontController::PER_BOOKING_UNITS).
const PER_BOOKING_UNITS = ['hour', 'tour', 'trip'];

// Activities, tours and services start on site at a time; rentals start with a pickup. Wording
// such as "24 h before pickup" reads "before the start" for them.
const START_CATEGORIES = ['activities', 'tours', 'excursions', 'services'];

export function startsOnSite(category = '') {
  return START_CATEGORIES.includes(category);
}

export function isPerBooking(per = '') {
  return PER_BOOKING_UNITS.includes(String(per).trim().toLowerCase());
}

// Translation key for a listing's price unit. Airport taxis and transport priced per "Trip" read
// "/ trajet" (fr) or "/ transfer" (en): "trip" is "sortie" in French, which suits a sandboarding
// outing but read "300 MAD / sortie" on an airport transfer.
const TRANSFER_CATEGORIES = ['airport-taxis', 'transportation'];

export function unitKey(per = 'Day', category = '') {
  const unit = String(per).trim().toLowerCase();
  if (unit === 'trip' && TRANSFER_CATEGORIES.includes(category)) {
    return 'Transfer';
  }
  // "Tour" is "visite" in French, right for guided tours but not for a balloon flight or a
  // sandboarding trip ("2000 MAD / visite"): other categories read "/ sortie" ("/ tour" in English).
  if (unit === 'tour' && category !== 'tours') {
    return 'TourOuting';
  }
  return per || 'Day';
}

// Weekly and monthly prices (2026-12-03): optional lower prices per day from 7 and from 30 days,
// for prices per day or per night. Same rule as the API (Listing::dailyRateFor), so the total shown
// is the total saved. Without them: the normal price whatever the length (as before).
export const WEEKLY_FROM_DAYS = 7;
export const MONTHLY_FROM_DAYS = 30;

export function longStayPrices({ price, per, weekly_price: weekly, monthly_price: monthly } = {}) {
  const unit = String(per || '').trim().toLowerCase();
  if (!['day', 'night', ''].includes(unit)) return { weekly: null, monthly: null };
  const base = Number(price) || 0;
  const clean = (value) => {
    const n = Number(value);
    return n > 0 && (base <= 0 || n <= base) ? n : null;
  };
  return { weekly: clean(weekly), monthly: clean(monthly) };
}

// { rate, tier: 'monthly' | 'weekly' | null } for a rental of `days` days
export function dailyRateFor(attributes = {}, days = 1) {
  const { weekly, monthly } = longStayPrices(attributes);
  if (monthly !== null && days >= MONTHLY_FROM_DAYS) return { rate: monthly, tier: 'monthly' };
  if (weekly !== null && days >= WEEKLY_FROM_DAYS) return { rate: weekly, tier: 'weekly' };
  return { rate: Number(attributes.price) || 0, tier: null };
}

// Total before any discount code: once for per-booking units, else days x rate for that length
// Prices per week / month / year: started weeks, months, years (same rule as the API). They were
// multiplied by the number of days, so a 3,000 MAD-per-week villa for 7 days showed 21,000 MAD.
const DAYS_PER_UNIT = { week: 7, month: 30, year: 365 };

export function rentalTotal(attributes = {}, days = 1) {
  if (isPerBooking(attributes.per)) return Number(attributes.price) || 0;
  const d = Math.max(1, days);
  const unitDays = DAYS_PER_UNIT[String(attributes.per || '').trim().toLowerCase()];
  if (unitDays) return Math.ceil(d / unitDays) * (Number(attributes.price) || 0);
  return Math.round(d * dailyRateFor(attributes, d).rate * 100) / 100;
}

// Cheapest long-rental price for a listing card: { price, days } (monthly first, the lowest) or null
export function longStayTeaser(attributes = {}) {
  const { weekly, monthly } = longStayPrices(attributes);
  if (monthly !== null && (weekly === null || monthly <= weekly)) return { price: monthly, days: MONTHLY_FROM_DAYS };
  if (weekly !== null) return { price: weekly, days: WEEKLY_FROM_DAYS };
  return null;
}
