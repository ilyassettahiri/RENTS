'use client';

import { useEffect } from 'react';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';


import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';
import { CATEGORIES, KNOWN_CITIES, PLURAL_TO_SINGULAR, formatLabel, inCityFr, categoryHeading } from 'src/utils/listing-seo';
import MainLayout from 'src/layouts/main';
import { useTranslate } from 'src/locales/use-locales';

const SECTIONS = {
  activities: { en: ['Activities', 'All activities'], fr: ['Activités', 'Toutes les activités'] },
  tours: { en: ['Tours', 'All tours'], fr: ['Visites', 'Toutes les visites'] },
  services: { en: ['Services', 'All services'], fr: ['Services', 'Tous les services'] },
};

// A removed listing's old URL (Google, a shared WhatsApp message) says what the visitor wanted:
// "/fr/tamraght/motorcycles/<listing>" -> scooters in Tamraght. Offer that page first, worded like
// the site's own page titles ("Location de matériel de surf à Tamraght", "Car rentals in Agadir").
function listingGone(pathname, lang) {
  const parts = String(pathname || '').split('/').filter(Boolean);
  if (parts.length !== 4 || parts[0] !== lang) return null;
  const where = (city) => (lang === 'fr' ? inCityFr(city) : `in ${formatLabel(city)}`);

  const [, a, b] = parts;
  if (SECTIONS[a] && KNOWN_CITIES.includes(b)) {
    const [name, all] = SECTIONS[a][lang];
    return {
      label: `${name} ${where(b)}`,
      href: `/${lang}/${a}/${b}`,
      all: { label: all, href: `/${lang}/${a}` },
    };
  }

  const singular = PLURAL_TO_SINGULAR[b];
  if (!singular || !KNOWN_CITIES.includes(a)) return null;
  const what = (city) =>
    lang === 'fr'
      ? `${categoryHeading(CATEGORIES[singular], 'fr')} ${where(city)}`
      : `${categoryHeading(CATEGORIES[singular], 'en', true)} ${where(city)}`;
  return {
    label: what(a),
    href: `/${lang}/${a}/${singular}-rentals`,
    all: a === 'morocco' ? null : { label: what('morocco'), href: `/${lang}/morocco/${singular}-rentals` },
  };
}

export default function NotFoundView() {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';
  const gone = listingGone(usePathname(), lang);
  // Old links (often a listing that was removed) landed on a dead end with only "Go Back Home":
  // offer the most visited rental pages instead, in the visitor's language.
  const popular = [
    { href: `/${lang}/tamraght/motorcycle-rentals`, label: t('Scooter rentals in Tamraght') },
    { href: `/${lang}/taghazout/motorcycle-rentals`, label: t('Scooter rentals in Taghazout') },
    { href: `/${lang}/agadir/car-rentals`, label: t('Car rentals in Agadir') },
    { href: `/${lang}/tamraght/surf-rentals`, label: t('Surfboard rentals in Tamraght') },
    { href: `/${lang}/stores`, label: t('All rental shops') },
  ];

  // The server sends "Page not found", but after hydration Next.js applied the page's own metadata
  // ("… in Xyzabc", or the site default) to the tab. Put the 404 title back once that has run.
  useEffect(() => {
    const title = lang === 'fr' ? 'Page introuvable | RENTS.ma' : 'Page not found | RENTS.ma';
    document.title = title;
    const timer = setTimeout(() => {
      document.title = title;
    }, 300);
    return () => clearTimeout(timer);
  }, [lang]);

  return (
    <MainLayout>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '80vh',
          backgroundColor: 'background.default',
        }}
      >
        <Container maxWidth="sm">
          <Stack
            spacing={3}
            alignItems="center"
            textAlign="center"
            sx={{ py: 4, px: 2 }}
          >

            <Typography variant="h2" component="h1">
              {gone
                ? t('This listing is no longer available')
                : t('Oops! Page Not Found')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {gone
                ? t('The provider removed it or it has been replaced. Similar rentals are still available:')
                : t('Sorry, we couldn’t find the page you’re looking for. It may have been moved or deleted.')}
            </Typography>
            {gone ? (
              <Stack spacing={1.5} alignItems="center" sx={{ width: 1 }}>
                {/* Long labels wrap on phones: normal line height (the theme's 2.3 made them overflow) */}
                <Button
                  component={RouterLink}
                  href={gone.href}
                  variant="contained"
                  color="primary"
                  size="large"
                  sx={{ lineHeight: 1.4, py: 1.25 }}
                >
                  {gone.label}
                </Button>
                {gone.all && (
                  <Button
                    component={RouterLink}
                    href={gone.all.href}
                    variant="outlined"
                    color="primary"
                    sx={{ lineHeight: 1.4, py: 1 }}
                  >
                    {gone.all.label}
                  </Button>
                )}
              </Stack>
            ) : (
              <Button component={RouterLink} href={`/${lang}`} variant="contained" size="large">
                {t('Go Back Home')}
              </Button>
            )}

            <Box sx={{ pt: 2, width: 1 }}>
              <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                {t('Popular rentals')}
              </Typography>
              <Stack spacing={1} alignItems="center">
                {popular.map((item) => (
                  <Button key={item.href} component={RouterLink} href={item.href} variant="text" size="small" sx={{ textTransform: 'none' }}>
                    {item.label}
                  </Button>
                ))}
              </Stack>
            </Box>
          </Stack>
        </Container>
      </Box>
    </MainLayout>
  );
}
