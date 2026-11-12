import PropTypes from 'prop-types';

import { NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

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
