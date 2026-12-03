// WhatsApp links to providers, shared by listing cards, the listing page and store pages.

// wa.me needs the international number, digits only: "+212 6…" / "00212 6…" / "06…" -> "2126…".
// Cards and store pages turned "00212…" into "+21200212…" (an invalid number).
export function waNumber(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  if (String(phone).trim().startsWith('+')) return digits;
  if (digits.startsWith('00')) return digits.slice(2);
  if (/^0\d{9}$/.test(digits)) return `212${digits.slice(1)}`;
  return digits;
}

// dd/mm/yyyy, as the date fields show it
function dayText(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

// "Dates: 25/11/2026 → 28/11/2026" (or one date for hour / trip / tour prices), so the provider
// knows straight away which days are asked about.
function datesText(lang, dates) {
  if (!dates?.start) return '';
  const start = dayText(dates.start);
  const end = dates.single || !dates.end ? '' : dayText(dates.end);
  if (!start) return '';
  if (lang === 'fr') return end ? `\nDates : du ${start} au ${end}` : `\nDate : ${start}`;
  return end ? `\nDates: ${start} to ${end}` : `\nDate: ${start}`;
}

// First message, in the visitor's language (it was always English, also from French pages).
export function waMessage({ lang = 'en', kind = 'listing', name = '', url = '', dates = null }) {
  const when = kind === 'listing' ? datesText(lang, dates) : '';
  if (lang === 'fr') {
    return kind === 'store'
      ? `Bonjour, je vous contacte au sujet de votre boutique sur RENTS.ma : "${name}" - ${url}`
      : `Bonjour, je vous contacte au sujet de cette annonce sur RENTS.ma : "${name}" - ${url}${when}`;
  }
  return kind === 'store'
    ? `Hello, I'm contacting you about your store on RENTS.ma: "${name}" - ${url}`
    : `Hello, I'm contacting you about this listing on RENTS.ma: "${name}" - ${url}${when}`;
}

// A number that can be called or written to (Call and WhatsApp buttons are hidden without one:
// Call opened an empty panel with a blank "tel:" link)
export function hasPhone(phone = '') {
  return waNumber(phone).length >= 8;
}

// null without a usable number: "wa.me/?text=" opened WhatsApp's "send to anyone" screen, so the
// visitor could send the message to a friend thinking it reached the company. Callers hide the button.
export function waLink({ phone, lang, kind, name, url, dates }) {
  if (!hasPhone(phone)) return null;
  return `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(waMessage({ lang, kind, name, url, dates }))}`;
}

// Dates chosen in the booking box of the listing page open now (saved by listing-form.js), or
// null. Only for that page: the dates of another listing are not sent.
export const LISTING_DATES_KEY = 'listingDates';

export function chosenListingDates(pathname) {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(LISTING_DATES_KEY));
    if (!saved || saved.path !== pathname || !saved.start) return null;
    return saved;
  } catch (error) {
    return null;
  }
}
