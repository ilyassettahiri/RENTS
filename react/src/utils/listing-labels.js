// Labels for a listing in the portal, in the words rents.ma shows customers.

// Unit after a price ("300 MAD / trajet"), same rule as the website (next/src/utils/price-display.js
// unitKey). The portal wrote "/ day" after every price, also for a transfer per trip, a villa per
// night or an activity per tour.
const UNIT_KEYS = {
  hour: "hour",
  day: "day",
  "half day": "half day",
  night: "night",
  week: "week",
  month: "month",
  year: "year",
  meal: "meal",
  trip: "trip",
  tour: "tour",
  excursion: "excursion",
};
const TRANSFER_CATEGORIES = ["airport-taxis", "transportation"];

export function unitLabel(t, per, category) {
  const unit = String(per || "day").trim().toLowerCase();
  // Airport taxis and transport per trip: "/ trajet" ("trip" is "sortie" in French)
  if (unit === "trip" && TRANSFER_CATEGORIES.includes(category)) return t("transfer");
  // "visite" suits guided tours, not a balloon flight or a sandboarding trip: "/ sortie"
  if (unit === "tour" && category !== "tours") return t("TourOuting");
  return UNIT_KEYS[unit] ? t(UNIT_KEYS[unit]) : unit;
}

// Category key ("airport-taxis") -> its label in the listing form's category list
const CATEGORY_LABELS = {
  motorcycles: "Motorcycles",
  cars: "Cars",
  scooters: "Scooters",
  "airport-taxis": "Airport Taxis",
  transportation: "Transportation",
  bicycles: "Bicycles",
  apartments: "Apartments",
  riads: "Riads",
  villas: "Villas",
  services: "Services",
  surf: "Surf",
  activities: "Activities",
  tours: "Tours",
  excursions: "Excursions",
  boats: "Boats",
  caravans: "Caravans",
};

export function categoryLabel(t, category) {
  return CATEGORY_LABELS[category] ? t(CATEGORY_LABELS[category]) : category;
}
