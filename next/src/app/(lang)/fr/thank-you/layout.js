import PropTypes from 'prop-types';

import { PRIVATE_TITLE, NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

// Private pages: always rendered fresh for each visit (as before the language layouts
// stopped reading the login cookie). Never cached or shared between visitors.
export const dynamic = 'force-dynamic';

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
