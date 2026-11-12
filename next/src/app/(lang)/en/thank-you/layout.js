import PropTypes from 'prop-types';

import { PRIVATE_TITLE, NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

// ----------------------------------------------------------------------

// Booking confirmation pages: keep out of Google.
export const metadata = {
  title: PRIVATE_TITLE,
  robots: NO_INDEX_ROBOTS,
};

export default function ThankYouSectionLayout({ children }) {
  return children;
}

ThankYouSectionLayout.propTypes = {
  children: PropTypes.node,
};
