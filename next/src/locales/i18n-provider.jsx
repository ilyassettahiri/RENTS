'use client';

import i18next from 'i18next';
import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { initReactI18next, I18nextProvider as Provider } from 'react-i18next';

import enCommon from './langs/en/common.json';
import enNavbar from './langs/en/navbar.json';
import frCommon from './langs/fr/common.json';
import frNavbar from './langs/fr/navbar.json';
import { fallbackLng, i18nOptions } from './config-locales';

// ----------------------------------------------------------------------

// Translations are bundled (they are small) instead of loaded later with import():
// with lazy loading they were not ready when the server rendered a page, so French
// pages came out in English and then switched in the browser (flicker + hydration errors).
const resources = {
  en: { common: enCommon, navbar: enNavbar },
  fr: { common: frCommon, navbar: frNavbar },
};

// Shared instance: holds the translations. Also read by locales/utils/number-format-locale.js.
if (!i18next.isInitialized) {
  i18next.use(initReactI18next).init({
    ...i18nOptions(),
    resources,
    initImmediate: false, // resources are already here, so init is synchronous
    react: { useSuspense: false },
  });
}

export function I18nProvider({ lang, children }) {
  const language = lang || fallbackLng;

  // Each page render gets its own copy set to the page language. On the server one shared
  // instance served every visitor, and switching its language per request could mix English
  // and French pages when two requests arrived at the same time.
  const i18n = useMemo(() => {
    const instance = i18next.cloneInstance({ lng: language, initImmediate: false });

    // In the browser there is one visitor, so keep the shared instance on the same language
    // (used by number formatting).
    if (typeof window !== 'undefined' && i18next.language !== language) {
      i18next.changeLanguage(language);
    }

    return instance;
  }, [language]);

  return <Provider i18n={i18n}>{children}</Provider>;
}

I18nProvider.propTypes = {
  lang: PropTypes.string,
  children: PropTypes.node.isRequired,
};
