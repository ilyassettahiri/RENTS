'use client';

import { useState, useEffect } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import Iconify from 'src/components/iconify';
import { ROOT_BILINGUAL_PAGES } from 'src/locales/use-locales';

// ----------------------------------------------------------------------
// Offers the same page in the visitor's browser language: a French browser on an English page
// (rents.ma/, /en/..., /faqs...) or an English one on a French page. It never redirects (Google
// and shared links keep the page they asked for); it only suggests, once, until dismissed.

const STORAGE_KEY = 'rents-lang-suggestion-dismissed';
const SHOW_AFTER_MS = 1500;

// Not during booking, sign-in or in the account area, where a prompt would only distract.
const SKIP = /^\/(en|fr)\/(checkout|auth|dashboard|thank-you|verification)(\/|$)/;

const TEXT = {
  fr: { message: 'Cette page existe en français.', action: 'Voir en français', close: 'Fermer' },
  en: { message: 'This page is available in English.', action: 'View in English', close: 'Close' },
};

// The same page in the other language, or null when it has none.
function counterpart(pathname) {
  const page = pathname.replace(/\/$/, '') || '/';
  if (SKIP.test(page)) return null;

  if (page === '/') return { lang: 'en', target: { fr: '/fr' } };

  const root = ROOT_BILINGUAL_PAGES.find((p) => page === p || page === `/fr${p}`);
  if (root) {
    return page === root
      ? { lang: 'en', target: { fr: `/fr${root}` } }
      : { lang: 'fr', target: { en: root } };
  }

  const match = page.match(/^\/(en|fr)(\/.*)?$/);
  if (!match) return null; // English-only pages (blog, posts, legal)
  const [, lang, rest = ''] = match;
  const other = lang === 'en' ? 'fr' : 'en';
  return { lang, target: { [other]: `/${other}${rest}` } };
}

// First of the browser's languages that the site has.
function browserLang() {
  const list = navigator.languages?.length ? navigator.languages : [navigator.language];
  const found = list.find((l) => /^(fr|en)\b/i.test(l || ''));
  return found ? found.slice(0, 2).toLowerCase() : null;
}

export default function LanguageSuggestion() {
  const [suggestion, setSuggestion] = useState(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY)) return undefined;
    } catch (error) {
      // storage blocked: still suggest
    }

    const page = counterpart(window.location.pathname);
    const wanted = browserLang();
    if (!page || !wanted || wanted === page.lang || !page.target[wanted]) return undefined;

    const href = `${page.target[wanted]}${window.location.search}`;
    const timer = window.setTimeout(() => setSuggestion({ lang: wanted, href }), SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setSuggestion(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch (error) {
      // storage blocked: hidden for this page only
    }
  };

  if (!suggestion) return null;
  const text = TEXT[suggestion.lang];

  return (
    <Snackbar
      open
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      sx={{ top: { xs: 72, md: 88 } }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        lang={suggestion.lang}
        sx={{
          pl: 2,
          pr: 0.5,
          py: 0.75,
          borderRadius: 1.5,
          bgcolor: 'grey.900',
          color: 'common.white',
          boxShadow: (theme) => theme.customShadows?.z16,
        }}
      >
        <Typography variant="body2">{text.message}</Typography>
        <Button
          href={suggestion.href}
          size="small"
          variant="contained"
          color="primary"
          onClick={dismiss}
          sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          {text.action}
        </Button>
        <IconButton size="small" onClick={dismiss} aria-label={text.close} sx={{ color: 'grey.400' }}>
          <Iconify icon="mingcute:close-line" width={18} />
        </IconButton>
      </Stack>
    </Snackbar>
  );
}
