export const fallbackLng = 'en';
export const languages = ['en', 'fr'];
export const defaultNS = 'common';
export const cookieName = 'i18next';

// ----------------------------------------------------------------------

export function i18nOptions(lng = fallbackLng, ns = defaultNS) {
  return {
    // debug: true,
    lng,
    fallbackLng,
    ns,
    defaultNS,
    fallbackNS: defaultNS,
    supportedLngs: languages,
    // The keys are the English sentences themselves: "Price:" was read as namespace "Price" with an
    // empty key and showed nothing (filter chips "Price:", "Rating:"). No page uses "ns:key".
    nsSeparator: false,
    keySeparator: false,
  };
}

