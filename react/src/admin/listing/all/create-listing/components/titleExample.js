// Example listing title for the chosen category (a placeholder only). The title field always showed
// a scooter ("125cc scooter with surf rack"), also for a riad or a trip, and on the edit page an
// untranslated "apartment for rent...".
const TITLE_EXAMPLES = {
  motorcycles: "Eg: apartment for rent...", // shown as "125cc scooter with surf rack..."
  scooters: "Eg: apartment for rent...",
  cars: "Eg: Dacia Logan with surf rack, daily or monthly",
  bicycles: "Eg: Electric bike, daily or weekly",
  caravans: "Eg: Camper van with kitchen and bed",
  surf: "Eg: Soft-top surfboard and wetsuit rental",
  apartments: "Eg: Room with breakfast, near the beach",
  riads: "Eg: Room with breakfast, near the beach",
  villas: "Eg: Room with breakfast, near the beach",
  "airport-taxis": "Eg: Agadir airport transfer to Tamraght",
  transportation: "Eg: Agadir airport transfer to Tamraght",
  services: "Eg: Surfboard and luggage storage, 24/7",
  activities: "Eg: Sunset sandboarding trip with hotel transfer",
  tours: "Eg: Sunset sandboarding trip with hotel transfer",
  excursions: "Eg: Sunset sandboarding trip with hotel transfer",
  boats: "Eg: Sunset sandboarding trip with hotel transfer",
};

export const titleExample = (category) => TITLE_EXAMPLES[category] || "Eg: apartment for rent...";

// The meta description field showed the title example: it is a short summary for Google.
export const SEO_EXAMPLE = "Eg: Short summary for Google: what, where, from what price";
