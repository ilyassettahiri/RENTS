'use client';

import PropTypes from 'prop-types';

import MainLayout from 'src/layouts/main';

// ----------------------------------------------------------------------

// Plain header, like the English page: "headerOnDark" (white logo and menu, no space above the
// page) is for pages with a dark top image, and this page is light, so the logo and menu were
// white on white and the confirmation box slid under them.
export default function Layout({ children }) {
  return <MainLayout>{children}</MainLayout>;
}

Layout.propTypes = {
  children: PropTypes.node,
};
