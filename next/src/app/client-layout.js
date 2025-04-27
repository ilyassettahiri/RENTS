"use client";

import 'src/global.css';

import { useRef } from 'react';


import PropTypes from 'prop-types';


import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { SettingsProvider } from 'src/components/settings';
import { AuthContextProvider } from 'src/context/AuthContextProvider';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import ThemeProvider from 'src/theme';

import { I18nProvider } from 'src/locales/i18n-provider';




export default function ClientLayout({ children, lang, initialAuthState  }) {

  const queryClientRef = useRef();
  if (!queryClientRef.current) {
    queryClientRef.current = new QueryClient();
  }


  return (


    <AuthContextProvider initialAuthState={initialAuthState}>
        <QueryClientProvider client={queryClientRef.current}>
          <I18nProvider lang={lang}>
            <LocalizationProvider>

                <SettingsProvider
                  defaultSettings={{
                    themeMode: 'light',
                    themeDirection: lang === 'ar' ? 'rtl' : 'ltr',
                    themeColorPresets: 'default',
                  }}
                >


                    <ThemeProvider>





                        {children}

                    </ThemeProvider>

                </SettingsProvider>
            </LocalizationProvider>
          </I18nProvider>
        </QueryClientProvider>
    </AuthContextProvider>
  );
}

ClientLayout.propTypes = {
  children: PropTypes.node,
  lang: PropTypes.string.isRequired,
  initialAuthState: PropTypes.bool.isRequired,

};
