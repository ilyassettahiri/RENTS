// Activities, tours and services happen on site at a time: nothing is picked up or returned.
// Same categories as the website (startsOnSite) and the API (App\Support\BookingKind).
export const ON_SITE_CATEGORIES = ["activities", "tours", "excursions", "services"];

export function startsOnSite(category = "") {
  return ON_SITE_CATEGORIES.includes(String(category || "").toLowerCase());
}
