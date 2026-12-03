// Links to the seller portal (accounts.rents.ma) carry the page language (2026-12-03): a company
// coming from a French page landed on the English sign-up form. The portal reads ?lang= and keeps it.
export function portalUrl(path, lang) {
  return `https://accounts.rents.ma${path}?lang=${lang === 'fr' ? 'fr' : 'en'}`;
}
