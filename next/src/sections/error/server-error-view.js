'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

// Shown when a page fails on the server (the API did not answer, during a deploy or maintenance):
// visitors saw Next.js's blank "Application error: a server-side exception has occurred". Kept
// plain on purpose (no site header, no data to load) so it shows whatever failed.

const WHATSAPP = '212673044836';

const TEXT = {
  en: {
    title: 'Something went wrong',
    text: 'This page could not be loaded just now. It is usually back in a few seconds.',
    retry: 'Try again',
    home: 'Back to home',
    help: 'Need help? WhatsApp us',
    whatsapp: 'Hello, a page on rents.ma did not load: ',
  },
  fr: {
    title: 'Un problème est survenu',
    text: "Cette page n'a pas pu être chargée pour le moment. Elle revient en général en quelques secondes.",
    retry: 'Réessayer',
    home: "Retour à l'accueil",
    help: "Besoin d'aide ? Écrivez-nous sur WhatsApp",
    whatsapp: "Bonjour, une page de rents.ma ne s'affiche pas : ",
  },
};

export default function ServerErrorView({ lang = 'en', reset }) {
  const s = TEXT[lang === 'fr' ? 'fr' : 'en'];
  const page = typeof window !== 'undefined' ? window.location.href : 'rents.ma';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', bgcolor: '#f8fafc', py: 8 }}>
      <Container maxWidth="sm" sx={{ textAlign: 'center' }}>
        <Typography component="a" href={lang === 'fr' ? '/fr' : '/en'} sx={{ display: 'inline-block', fontWeight: 900, fontSize: 28, letterSpacing: 1, color: '#0b0d10', textDecoration: 'none', mb: 5 }}>
          RENTS
        </Typography>
        <Typography component="h1" sx={{ fontWeight: 800, fontSize: { xs: 26, md: 32 }, lineHeight: 1.25, mb: 1.5 }}>
          {s.title}
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 16, lineHeight: 1.6, mb: 4 }}>{s.text}</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
          <Button variant="contained" size="large" onClick={() => (reset ? reset() : window.location.reload())}>
            {s.retry}
          </Button>
          <Button variant="outlined" size="large" href={lang === 'fr' ? '/fr' : '/en'}>
            {s.home}
          </Button>
        </Stack>
        <Typography
          component="a"
          href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(s.whatsapp + page)}`}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ display: 'inline-block', mt: 4, color: '#128c7e', fontWeight: 600, fontSize: 15 }}
        >
          {s.help}
        </Typography>
      </Container>
    </Box>
  );
}

ServerErrorView.propTypes = {
  lang: PropTypes.string,
  reset: PropTypes.func,
};
