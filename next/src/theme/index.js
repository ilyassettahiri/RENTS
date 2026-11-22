'use client';

import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

import CssBaseline from '@mui/material/CssBaseline';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';

import { useSettingsContext } from 'src/components/settings';

import { palette } from './palette';
import { shadows } from './shadows';
import { typography } from './typography';
import RTL from './options/right-to-left';
import { customShadows } from './custom-shadows';
import { createPresets } from './options/presets';
import { componentsOverrides } from './overrides';
import NextAppDirEmotionCacheProvider from './next-emotion-cache';

// ----------------------------------------------------------------------

// Pagination labels for screen readers: MUI's are English only ("Go to page 2" on French pages).
const PAGINATION_LABELS_FR = {
  first: 'Aller à la première page',
  last: 'Aller à la dernière page',
  next: 'Page suivante',
  previous: 'Page précédente',
};

function paginationLabel(type, page, selected) {
  if (type === 'page') return selected ? `Page ${page}` : `Aller à la page ${page}`;
  return PAGINATION_LABELS_FR[type] || '';
}

export default function ThemeProvider({ children }) {
  const settings = useSettingsContext();
  const { i18n } = useTranslation();
  const isFrench = i18n?.language?.startsWith('fr');

  const presets = createPresets(settings.themeColorPresets);

  // Always light: the pages' own CSS (cards, listing page, footer) is light-only, so dark mode
  // gave white text on white backgrounds. Visitors who had switched it on are reset too.
  const themeMode = 'light';

  const memoizedValue = useMemo(
    () => ({
      palette: {
        ...palette(themeMode),
        ...presets.palette,
      },
      customShadows: {
        ...customShadows(themeMode),
        ...presets.customShadows,
      },
      direction: settings.themeDirection,
      shadows: shadows(themeMode),
      shape: { borderRadius: 8 },
      typography,
    }),
    [themeMode, settings.themeDirection, presets.palette, presets.customShadows]
  );

  const theme = createTheme(memoizedValue);

  theme.components = componentsOverrides(theme);
  // Larger page buttons (40px instead of 32px, easier to tap) and French labels on French pages.
  const paginationRoot = theme.components.MuiPagination?.styleOverrides?.root;
  theme.components.MuiPagination = {
    ...theme.components.MuiPagination,
    styleOverrides: {
      ...theme.components.MuiPagination?.styleOverrides,
      root: (args) => ({
        ...(typeof paginationRoot === 'function' ? paginationRoot(args) : paginationRoot),
        // Tighter spacing on phones so "‹ 1 … 6 ›" stays on one line with the larger buttons
        [theme.breakpoints.down('sm')]: {
          '& .MuiPaginationItem-root': { marginLeft: 1, marginRight: 1 },
        },
      }),
    },
    defaultProps: {
      size: 'large',
      ...(isFrench && { getItemAriaLabel: paginationLabel }),
    },
  };

  return (
    <NextAppDirEmotionCacheProvider options={{ key: 'css' }}>
      <MuiThemeProvider theme={theme}>
        <RTL themeDirection={settings.themeDirection}>
          <CssBaseline />
          {children}
        </RTL>
      </MuiThemeProvider>
    </NextAppDirEmotionCacheProvider>
  );
}

ThemeProvider.propTypes = {
  children: PropTypes.node,
};
