// next/src/sections/business-list/storeFilters.js

// ─── All business categories ───────────────────────────────────
export const STORE_CATEGORIES = [
  { value: 'all',           label: 'All' },
  { value: 'apartments',    label: 'Apartments' },
  { value: 'cars',          label: 'Cars' },
  { value: 'offices',       label: 'Offices' },
  { value: 'activities',    label: 'Activities' },
  { value: 'engins',        label: 'Engins' },
  { value: 'lands',         label: 'Lands' },
  { value: 'transportation',label: 'Transportation' },
  { value: 'bicycles',      label: 'Bicycles' },
  { value: 'villas',        label: 'Villas' },
  { value: 'audio',         label: 'Audio' },
  { value: 'boats',         label: 'Boats' },
  { value: 'boxing',        label: 'Boxing' },
  { value: 'cameras',       label: 'Cameras' },
  { value: 'trucks',        label: 'Trucks' },
  { value: 'caravans',      label: 'Caravans' },
  { value: 'chargers',      label: 'Chargers' },
  { value: 'clothes',       label: 'Clothes' },
  { value: 'diving',        label: 'Diving' },
  { value: 'drones',        label: 'Drones' },
  { value: 'electrical-tools', label: 'Electrical Tools' },
  { value: 'football',      label: 'Football' },
  { value: 'furniture',     label: 'Furniture' },
  { value: 'gaming',        label: 'Gaming' },
  { value: 'golf',          label: 'Golf' },
  { value: 'home-appliances', label: 'Home Appliances' },
  { value: 'hunting',       label: 'Hunting' },
  { value: 'jewelry',       label: 'Jewelry' },
  { value: 'ladders',       label: 'Ladders' },
  { value: 'laptops',       label: 'Laptops' },
  { value: 'lighting',      label: 'Lighting' },
  { value: 'books',         label: 'Books' },
  { value: 'shops',         label: 'Shops' },
  { value: 'houses',        label: 'Houses' },
  { value: 'mechanical-tools', label: 'Mechanical Tools' },
  { value: 'restaurants',   label: 'Restaurants' },
  { value: 'motorcycles',   label: 'Motorcycles' },
  { value: 'gym',           label: 'Gym' },
  { value: 'musical',       label: 'Musical' },
  { value: 'tours',         label: 'Tours' },
  { value: 'power-tools',   label: 'Power Tools' },
  { value: 'pressure-washers', label: 'Pressure Washers' },
  { value: 'printers',      label: 'Printers' },
  { value: 'riads',         label: 'Riads' },
  { value: 'routers',       label: 'Routers' },
  { value: 'scooters',      label: 'Scooters' },
  { value: 'services',      label: 'Services' },
  { value: 'sound-systems', label: 'Sound Systems' },
  { value: 'surf',          label: 'Surf' },
  { value: 'tablets',       label: 'Tablets' },
  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'tennis',        label: 'Tennis' },
  { value: 'tents',         label: 'Tents' },
  { value: 'billiard',      label: 'Billiard' },
];


export const PRODUCT_RATING_OPTIONS = ['up4Star','up3Star','up2Star','up1Star'];

// ─── Default for the **List** page (no price) ────
export const listOptions = {
  filters:    ['category','ratings'],
  categories: STORE_CATEGORIES,
  ratings:    PRODUCT_RATING_OPTIONS,
};

export const listState = {
  category: 'all',
  rating:   '',
};

// ─── Default for the **Store-Detail** page (with price) ───
export const detailOptions = {
  filters:    ['category','price','ratings'],
  categories: STORE_CATEGORIES,
  ratings:    PRODUCT_RATING_OPTIONS,
  price:      true,
};

export const detailState = {
  category:   'all',
  rating:     '',
  priceRange: { start: 0, end: 0 },
};

// ─── Export a lookup so you can pick one or the other: ───
export const categoryFilterOptions = {
  list:   listOptions,
  detail: detailOptions,
};

export const defaultState = {
  list:   listState,
  detail: detailState,
};
