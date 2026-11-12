import PropTypes from 'prop-types';

import { PRIVATE_TITLE, NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

// ----------------------------------------------------------------------

// Checkout pages: keep out of Google.
export const metadata = {
  title: PRIVATE_TITLE,
  robots: NO_INDEX_ROBOTS,
};

export default function CheckoutSectionLayout({ children }) {
  return children;
}

CheckoutSectionLayout.propTypes = {
  children: PropTypes.node,
};
