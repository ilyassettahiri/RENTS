'use client';

import { useRef } from 'react';
import PropTypes from 'prop-types';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import 'src/global.css';
import ThemeProvider from 'src/theme';
import { I18nProvider } from 'src/locales/i18n-provider';
import { AuthContextProvider } from 'src/context/AuthContextProvider';
import { ListedCategoriesProvider } from 'src/context/listed-categories';

import { SettingsProvider } from 'src/components/settings';

// ----------------------------------------------------------------------

// RENTS.ma only has English and French, both left-to-right.
const DEFAULT_SETTINGS = {
  themeMode: 'light',
  themeDirection: 'ltr',
  themeColorPresets: 'default',
};

export default function ClientLayout({ children, lang, initialAuthState, listedCategories = null }) {
  // One QueryClient per browser session, created once.
  const queryClientRef = useRef();
  if (!queryClientRef.current) {
    queryClientRef.current = new QueryClient({
      defaultOptions: {
        queries: {
          refetchOnWindowFocus: false, // Avoids repeated calls to the Laravel API
          staleTime: 5 * 60 * 1000, // Data stays fresh for 5 minutes
        },
      },
    });
  }

  // Date pickers are not wrapped here: each one (filters, dashboard)
  // already has its own LocalizationProvider with a date adapter.
  return (
    <QueryClientProvider client={queryClientRef.current}>
      <AuthContextProvider initialAuthState={initialAuthState}>
        <I18nProvider lang={lang}>
          <SettingsProvider defaultSettings={DEFAULT_SETTINGS}>
            <ThemeProvider>
              <ListedCategoriesProvider value={listedCategories}>{children}</ListedCategoriesProvider>
            </ThemeProvider>
          </SettingsProvider>
        </I18nProvider>
      </AuthContextProvider>
    </QueryClientProvider>
  );
}

ClientLayout.propTypes = {
  children: PropTypes.node,
  lang: PropTypes.oneOf(['en', 'fr']).isRequired,
  initialAuthState: PropTypes.bool.isRequired,
  listedCategories: PropTypes.arrayOf(PropTypes.string),
};
