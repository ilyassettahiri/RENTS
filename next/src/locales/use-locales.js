'use client';

import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useRouter } from 'src/routes/hooks';


import { allLangs } from './all-langs';
import { fallbackLng } from './config-locales';

// ----------------------------------------------------------------------

export const ROOT_BILINGUAL_PAGES = ['/faqs', '/contact-us', '/about', '/privacy-policy', '/terms-of-service'];

export function useTranslate(ns) {

  const { t, i18n } = useTranslation(ns);

  const fallback = allLangs.filter((lang) => lang.value === fallbackLng)[0];

  const currentLang = allLangs.find((lang) => lang.value === i18n.resolvedLanguage);
  const router = useRouter();

  const onChangeLang = useCallback(
    async (newLang) => {
      try {
        await i18n.changeLanguage(newLang);

        // Swap the /en or /fr prefix and keep the query. English-only pages have no prefix
        // (/blog, /post/…, /privacy-policy): pathname.slice(3) turned /faqs into /frqs, a 404.
        // Those pages stay put; only the menus and footer change language.
        const { pathname, search } = window.location;
        // Pages that are /x in English and /fr/x in French (there is no /en/x).
        const page = pathname.replace(/\/$/, '');
        const rootPage = ROOT_BILINGUAL_PAGES.find((p) => page === p || page === `/fr${p}`);
        if (rootPage) {
          const target = newLang === 'fr' ? `/fr${rootPage}` : rootPage;
          if (target !== page) router.push(`${target}${search}`);
        } else if (/^\/(en|fr)(\/|$)/.test(pathname)) {
          router.push(`/${newLang}${pathname.slice(3)}${search}`);
        }

      } catch (error) {
        console.error(error);
      }
    },
    [i18n, router]
  );

  return {
    t,
    i18n,
    onChangeLang,
    currentLang: currentLang ?? fallback,
  };
}
