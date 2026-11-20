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

// First message, in the visitor's language (it was always English, also from French pages).
export function waMessage({ lang = 'en', kind = 'listing', name = '', url = '' }) {
  if (lang === 'fr') {
    return kind === 'store'
      ? `Bonjour, je vous contacte au sujet de votre boutique sur RENTS.ma : "${name}" - ${url}`
      : `Bonjour, je vous contacte au sujet de cette annonce sur RENTS.ma : "${name}" - ${url}`;
  }
  return kind === 'store'
    ? `Hello, I'm contacting you about your store on RENTS.ma: "${name}" - ${url}`
    : `Hello, I'm contacting you about this listing on RENTS.ma: "${name}" - ${url}`;
}

export function waLink({ phone, lang, kind, name, url }) {
  return `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(waMessage({ lang, kind, name, url }))}`;
}
