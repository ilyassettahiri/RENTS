'use client';

import i18next from 'i18next';
import { useMemo } from 'react';
import PropTypes from 'prop-types'; // Import PropTypes for type checking

import resourcesToBackend from 'i18next-resources-to-backend';
import { initReactI18next, I18nextProvider as Provider } from 'react-i18next';



import { i18nOptions, fallbackLng } from './config-locales';

// ----------------------------------------------------------------------




const init = { ...i18nOptions(), detection: { caches: ['cookie'] } };

i18next

  .use(initReactI18next)
  .use(resourcesToBackend((lang, ns) => import(`./langs/${lang}/${ns}.json`)))
  .init(init);

// ----------------------------------------------------------------------

export function I18nProvider({ lang, children }) {


  useMemo(() => {
    if (lang) {
      i18next.changeLanguage(lang);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <Provider i18n={i18next}>{children}</Provider>;
}

// PropTypes validation
I18nProvider.propTypes = {
  lang: PropTypes.string, // 'lang' should be a string
  children: PropTypes.node.isRequired, // 'children' can be any renderable content and is required
};
