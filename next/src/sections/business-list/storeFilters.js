// next/src/sections/business-list/storeFilters.js

// ─── All business categories ───────────────────────────────────
export const STORE_CATEGORIES = [
  { value: 'all',           label: 'All' },
  { value: 'apartments',    label: 'Apartments' },
  { value: 'cars',          label: 'Cars' },

  { value: 'activities',    label: 'Activities' },

  { value: 'transportation',label: 'Transportation' },
  { value: 'bicycles',      label: 'Bicycles' },
  { value: 'villas',        label: 'Villas' },

  { value: 'boats',         label: 'Boats' },

  { value: 'cameras',       label: 'Cameras' },

  { value: 'caravans',      label: 'Caravans' },
  { value: 'electrical-tools', label: 'Electrical Tools' },
  { value: 'mechanical-tools', label: 'Mechanical Tools' },

  { value: 'motorcycles',   label: 'Motorcycles' },
  { value: 'tours',         label: 'Tours' },
  { value: 'riads',         label: 'Riads' },
  { value: 'scooters',      label: 'Scooters' },
  { value: 'services',      label: 'Services' },
  { value: 'surf',          label: 'Surf' },
  { value: 'airport-taxis', label: 'Airport Taxis' },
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
