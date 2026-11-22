'use client';

import PropTypes from 'prop-types';
import { useContext } from 'react';
import { AuthContext } from 'src/context/AuthContextProvider';

import { paths as getPaths } from 'src/routes/paths';
import { useTranslate } from 'src/locales/use-locales';
import Box from '@mui/material/Box';
import { useBoolean } from 'src/hooks/use-boolean';
import Nav from 'src/layouts/account/nav';

import { IconSprite } from 'src/components/iconify/bundle-icon';

import { HEADER } from '../config-layout';
import Header from './header';
import Footer from './footer';
import LanguageSuggestion from './language-suggestion';

export default function MainLayout({ children, headerOnDark = false, disabledSpacing = false, headerColor = 'white', sx, ...other }) {
  const navOpen = useBoolean();
  const { isAuthenticated } = useContext(AuthContext);
  const { currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  const handleOpenNav = () => {
    if (isAuthenticated) {
      navOpen.onTrue();
    } else {
      window.location.href = paths.login;
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        ...sx,
      }}
      {...other}
    >
      {/* Card icons drawn once per page; listing cards reference them (see bundle-icon.js) */}
      <IconSprite />

      <Header headerOnDark={headerOnDark} onOpenNav={handleOpenNav} headerColor={headerColor} />

      {/* Synchronized account menu drawer */}
      {isAuthenticated && <Nav open={navOpen.value} onClose={navOpen.onFalse} />}

      <Box component="main" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        {!(disabledSpacing || headerOnDark) && (
          <Box
            sx={{
              height: { xs: HEADER.H_MOBILE, md: HEADER.H_DESKTOP },
            }}
          />
        )}
        {children}
      </Box>

      <Footer />

      <LanguageSuggestion />
    </Box>
  );
}

MainLayout.propTypes = {
  children: PropTypes.node,
  disabledSpacing: PropTypes.bool,
  headerOnDark: PropTypes.bool,
  sx: PropTypes.object,
  headerColor: PropTypes.oneOf(['white', 'black']),
};
