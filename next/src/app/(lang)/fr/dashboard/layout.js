import PropTypes from 'prop-types';

import MainLayout from 'src/layouts/main';
import { PRIVATE_TITLE, NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

// ----------------------------------------------------------------------

// Server layout so it can set metadata. MainLayout itself stays a client component.
// Dashboard pages are private: keep them out of Google.
export const metadata = {
  title: PRIVATE_TITLE,
  robots: NO_INDEX_ROBOTS,
};

export default function Layout({ children }) {
  return <MainLayout>{children}</MainLayout>;
}

Layout.propTypes = {
  children: PropTypes.node,
};
