'use client';

import { useEffect } from 'react';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';


import { RouterLink } from 'src/routes/components';
import MainLayout from 'src/layouts/main';
import { useTranslate } from 'src/locales/use-locales';

export default function NotFoundView() {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';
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
              {t('Oops! Page Not Found')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t('Sorry, we couldn’t find the page you’re looking for. It may have been moved or deleted.')}
            </Typography>
            <Button
              component={RouterLink}
              href={`/${lang}`}
              variant="contained"
              size="large"
              sx={{ textTransform: 'none' }}
            >
              {t('Go Back Home')}
            </Button>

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
