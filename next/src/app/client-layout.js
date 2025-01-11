"use client";

import 'src/global.css';

// ----------------------------------------------------------------------
import { useEffect } from 'react';

import PropTypes from 'prop-types';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { SettingsProvider } from 'src/components/settings';

import { MotionLazy } from 'src/components/animate/motion-lazy';
import ProgressBar from 'src/components/progress-bar';
import ThemeProvider from 'src/theme';

import { I18nProvider } from 'src/locales/i18n-provider';




export default function ClientLayout({ children, lang  }) {




  return (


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
                    <MotionLazy>


                      {/* <ProgressBar /> */}
                      {/* <SettingsDrawer /> */}
                      {children}
                    </MotionLazy>
                  </ThemeProvider>

              </SettingsProvider>
          </LocalizationProvider>
        </I18nProvider>


  );
}

ClientLayout.propTypes = {
  children: PropTypes.node,
  lang: PropTypes.string.isRequired,
};
