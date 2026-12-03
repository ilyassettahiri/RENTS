/* eslint-disable react/prop-types */


import React, { useMemo } from 'react';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { setDefaultOptions } from 'date-fns';
import { fr as dateFnsFr } from 'date-fns/locale';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';


// Import translation files with corrected paths
import enTranslation from 'locales/langs/en/common.json';
import frTranslation from 'locales/langs/fr/common.json';

// Language kept between visits (it went back to English on every reload, so French-speaking
// companies had to switch each time). First visit: the browser's language when it is French.
const LANG_KEY = 'rents_portal_lang';
// A link from the public site carries ?lang=fr or ?lang=en (2026-12-03): a company coming from the
// French "Devenir partenaire" page landed on an English sign-up form.
const savedLang = (() => {
  try {
    const fromLink = new URLSearchParams(window.location.search).get('lang');
    if (fromLink === 'fr' || fromLink === 'en') {
      window.localStorage.setItem(LANG_KEY, fromLink);
      return fromLink;
    }
  } catch (e) {
    // no address or storage: go on below
  }
  try {
    const v = window.localStorage.getItem(LANG_KEY);
    if (v === 'fr' || v === 'en') return v;
  } catch (e) {
    // storage blocked: use the browser language
  }
  return typeof navigator !== 'undefined' && /^fr\b/i.test(navigator.language || '') ? 'fr' : 'en';
})();

// Initialize i18n
i18n
  
  .use(initReactI18next) // Connects i18n to React
  .init({
    resources: {
      en: { translation: enTranslation },
      fr: { translation: frTranslation },
      
    },
    lng: savedLang,
    fallbackLng: 'en', // Fallback language
    // The keys are the English sentences themselves. By default i18next reads "a: b" as namespace
    // "a" + key "b" (and "a.b" as nested keys), so the 116 sentences with a colon showed in English,
    // cut at the colon ("we check them, then approve your store..."), in both languages.
    nsSeparator: false,
    keySeparator: false,
    debug: process.env.NODE_ENV === 'development', // logs only while developing (not for sellers)
    interpolation: {
      escapeValue: false, // React already does escaping
    },
  });

// <html lang> follows the chosen language (it stayed "en"): screen readers read French correctly,
// and buttons / status chips stop Capitalising Every Word in French (see SoftButton, SoftBadge).
const setHtmlLang = (lng) => {
  const code = String(lng || 'en').slice(0, 2);
  if (typeof document !== 'undefined') document.documentElement.lang = code;
  // Dates in the chosen language too: French pages showed "Tue 1 Dec 2026" and "Dec 01, 2026".
  // One switch for both date libraries the pages use (date-fns format, dayjs).
  setDefaultOptions({ locale: code === 'fr' ? dateFnsFr : undefined });
  dayjs.locale(code === 'fr' ? 'fr' : 'en');
};
setHtmlLang(i18n.language);
i18n.on('languageChanged', (lng) => {
  setHtmlLang(lng);
  try {
    window.localStorage.setItem(LANG_KEY, String(lng).slice(0, 2));
  } catch (e) {
    // storage blocked: the choice lasts until the page is reloaded
  }
});

// Create I18nProvider component
export const I18nProvider = ({ children, lang }) => {
  useMemo(() => {
    if (lang) {
      i18n.changeLanguage(lang);
    }
  }, [lang]);

  return <>{children}</>;
};

export default I18nProvider;