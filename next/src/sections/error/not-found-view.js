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
import Iconify from 'src/components/iconify';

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

  const WHITE = { bgcolor: 'common.white', color: '#0b0d10', fontWeight: 700, textTransform: 'none', lineHeight: 1.4, py: 1.25, '&:hover': { bgcolor: 'grey.200' } };
  const icons = ['solar:scooter-bold-duotone', 'solar:scooter-bold-duotone', 'solar:wheel-bold-duotone', 'solar:swimming-bold-duotone', 'solar:shop-bold-duotone'];

  return (
    <MainLayout>
      {/* Redesigned 2026-12-01: same dark banner as the other pages, popular rentals as cards */}
      <Box
        sx={{
          pt: { xs: 8, md: 12 },
          pb: { xs: 12, md: 16 },
          px: 2.5,
          textAlign: 'center',
          color: 'common.white',
          bgcolor: '#0b0d10',
          backgroundImage: 'radial-gradient(ellipse at top, rgba(30,144,255,0.25) 0%, transparent 60%)',
        }}
      >
        <Container maxWidth="sm">
          <Typography
            aria-hidden
            sx={{ fontWeight: 800, fontSize: { xs: 88, md: 120 }, lineHeight: 1, letterSpacing: '-0.04em', color: 'rgba(255,255,255,0.12)', mb: 1 }}
          >
            404
          </Typography>
          <Typography component="h1" sx={{ fontWeight: 800, fontSize: { xs: 28, md: 40 }, lineHeight: 1.2, mb: 2 }}>
            {gone ? t('This listing is no longer available') : t('Oops! Page Not Found')}
          </Typography>
          <Typography sx={{ color: 'grey.400', lineHeight: 1.75, mb: 4 }}>
            {gone
              ? t('The provider removed it or it has been replaced. Similar rentals are still available:')
              : t('Sorry, we couldn’t find the page you’re looking for. It may have been moved or deleted.')}
          </Typography>
          {gone ? (
            <Stack spacing={1.5} alignItems="center" sx={{ width: 1 }}>
              {/* Long labels wrap on phones: normal line height (the theme's 2.3 made them overflow) */}
              <Button component={RouterLink} href={gone.href} variant="contained" size="large" sx={WHITE}>
                {gone.label}
              </Button>
              {gone.all && (
                <Button
                  component={RouterLink}
                  href={gone.all.href}
                  variant="outlined"
                  sx={{ lineHeight: 1.4, py: 1, textTransform: 'none', color: 'common.white', borderColor: 'rgba(255,255,255,0.32)' }}
                >
                  {gone.all.label}
                </Button>
              )}
            </Stack>
          ) : (
            <Button component={RouterLink} href={`/${lang}`} variant="contained" size="large" sx={{ ...WHITE, px: 4 }}>
              {t('Go Back Home')}
            </Button>
          )}
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ mt: { xs: -7, md: -9 }, mb: { xs: 8, md: 12 }, position: 'relative' }}>
        <Box sx={{ p: { xs: 2.5, md: 4 }, borderRadius: 4, bgcolor: 'background.paper', border: '1px solid rgba(145,158,171,0.2)', boxShadow: '0 24px 48px -16px rgba(16,24,40,0.18)' }}>
          <Typography variant="overline" sx={{ display: 'block', color: 'text.disabled', mb: 2, textAlign: 'center' }}>
            {t('Popular rentals')}
          </Typography>
          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            {popular.map((item, index) => (
              <Box
                key={item.href}
                component={RouterLink}
                href={item.href}
                sx={{
                  p: 2,
                  gap: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: 2,
                  color: 'text.primary',
                  textDecoration: 'none',
                  border: '1px solid rgba(145,158,171,0.2)',
                  transition: 'border-color .2s, background-color .2s',
                  '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(30,144,255,0.04)' },
                }}
              >
                <Iconify icon={icons[index]} width={26} sx={{ color: 'primary.main', flexShrink: 0 }} />
                <Typography variant="subtitle2" sx={{ flexGrow: 1, lineHeight: 1.4 }}>
                  {item.label}
                </Typography>
                <Iconify icon="eva:arrow-ios-forward-fill" width={18} sx={{ color: 'text.disabled' }} />
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </MainLayout>
  );
}
