'use client';

import PropTypes from 'prop-types';
import { useContext, createContext } from 'react';

// Categories that have at least one published listing (['motorcycles', 'cars', ...]), read by
// the root layouts (src/utils/listing-seo.js getListedCategories) so the menu can leave out
// sections with nothing to show. null when unknown: everything is shown.
const ListedCategoriesContext = createContext(null);

export function ListedCategoriesProvider({ value, children }) {
  return <ListedCategoriesContext.Provider value={value}>{children}</ListedCategoriesContext.Provider>;
}

ListedCategoriesProvider.propTypes = {
  value: PropTypes.arrayOf(PropTypes.string),
  children: PropTypes.node,
};

export const useListedCategories = () => useContext(ListedCategoriesContext);
