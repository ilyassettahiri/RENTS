
export const PRODUCT_GENDER_OPTIONS   = [
  { label: 'Men',   value: 'Men' },
  { label: 'Women', value: 'Women' },
  { label: 'Kids',  value: 'Kids' },
];


// cars

export const CAR_MODELS        = ['Hyundai Accent','Toyota Corolla','Honda Civic'];
export const CAR_TRANSMISSIONS = ['Automatic','Manual'];
export const CAR_FUEL_TYPES    = ['Petrol','Diesel','Electric','Hybrid'];
export const CAR_DOOR_COUNTS   = ['2','3','4','5'];
export const CAR_SEAT_COUNTS   = ['2','4','5','7'];


export const PRODUCT_RATING_OPTIONS   = ['up4Star', 'up3Star', 'up2Star', 'up1Star'];
export const PRODUCT_CATEGORY_OPTIONS = ['Shoes', 'Apparel', 'Accessories'];

export const defaultOptions = {
    filters: ['price','ratings'],
    price:   true,
    ratings: PRODUCT_RATING_OPTIONS,
};





export const categoryOverrides = {


  cars: {

    filters: [
      'modelSearch',
      'transmission',
      'fuelType',
      'doors',
      'seats',
      'price',
      'ratings',
    ],


    modelSearch: true,
    models:      CAR_MODELS,

    transmission: true,
    transmissions: CAR_TRANSMISSIONS,

    fuelType:   true,
    fuelTypes:  CAR_FUEL_TYPES,

    doors:      true,
    doorCounts: CAR_DOOR_COUNTS,

    seats:      true,
    seatCounts: CAR_SEAT_COUNTS,
  },


  villas: {
    rooms:     ['Studio','1 BR','2 BR','3+ BR'],
    amenities: ['Pool','Gym','Parking','Pet Friendly'],
  },

};


export const categoryFilterOptions = {
    // default always has price + ratings
    default: { ...defaultOptions },
    // for each override, merge in the defaults
    ...Object.fromEntries(
      Object.entries(categoryOverrides).map(([key, opts]) => [
        key,
        { ...defaultOptions, ...opts }
      ])
    ),
};

export const defaultState = {
  priceRange: { start: 0, end: 0 },
  rating:     '',
};


export const stateOverrides = {
  cars: {
    model:        '',
    transmission: '',
    fuelType:     '',
    doors:        '',
    seats:        '',
  },
  villas: {
    rooms:     [],
    amenities: [],
  },

};
