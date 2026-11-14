import PropTypes from 'prop-types';

import { NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

// Private pages: always rendered fresh for each visit (as before the language layouts
// stopped reading the login cookie). Never cached or shared between visitors.
export const dynamic = 'force-dynamic';

// ----------------------------------------------------------------------

// Login, register and password pages: keep out of Google.
export const metadata = {
  robots: NO_INDEX_ROBOTS,
};

export default function AuthSectionLayout({ children }) {
  return children;
}

AuthSectionLayout.propTypes = {
  children: PropTypes.node,
};
