'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

import Header from 'src/layouts/main/header';
import { HEADER } from 'src/layouts/config-layout';
import { portalUrl } from 'src/utils/portal-url';

// ----------------------------------------------------------------------

// Login, register and password pages. Redesigned 2026-12-01: the form beside a dark panel that
// says why booking here is safe (desktop); on phones the form comes first, then a short trust list.

const TEXT = {
  en: {
    title: 'Rent with confidence in Morocco',
    text: 'Scooters, cars, surf gear and activities from registered companies checked by our team.',
    points: [
      { icon: 'solar:verified-check-bold', label: 'Verified, registered companies only' },
      { icon: 'solar:hand-money-bold', label: 'Nothing to pay online: pay at pickup' },
      { icon: 'solar:calendar-mark-bold', label: 'Free cancellation up to 24 hours before pickup' },
    ],
    partner: 'Rental or activity company?',
    partnerLink: 'Go to the partner space',
  },
  fr: {
    title: 'Louez en toute confiance au Maroc',
    text: 'Scooters, voitures, matériel de surf et activités de sociétés immatriculées vérifiées par notre équipe.',
    points: [
      { icon: 'solar:verified-check-bold', label: 'Uniquement des sociétés immatriculées et vérifiées' },
      { icon: 'solar:hand-money-bold', label: 'Rien à payer en ligne : paiement à la prise en charge' },
      { icon: 'solar:calendar-mark-bold', label: "Annulation gratuite jusqu'à 24 heures avant" },
    ],
    partner: "Société de location ou d'activités ?",
    partnerLink: "Accéder à l'espace partenaire",
  },
};

const COVER = 'https://cdn.rents.ma/front/categoriescover/motorcycles.jpg';

function TrustList({ points, dark }) {
  return (
    <Stack spacing={1.5}>
      {points.map((point) => (
        <Stack key={point.label} direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 32,
              height: 32,
              flexShrink: 0,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: dark ? '#4da3ff' : 'primary.main',
              bgcolor: dark ? 'rgba(77,163,255,0.14)' : 'rgba(30,144,255,0.1)',
            }}
          >
            <Iconify icon={point.icon} width={18} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 600, color: dark ? 'grey.200' : 'text.primary', lineHeight: 1.5 }}>
            {point.label}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

TrustList.propTypes = { points: PropTypes.array, dark: PropTypes.bool };

export default function AuthBackgroundLayout({ children }) {
  const theme = useTheme();
  const { currentLang } = useTranslate();
  const s = TEXT[currentLang?.value === 'fr' ? 'fr' : 'en'];

  return (
    <>
      <Header />

      <Box
        sx={{
          minHeight: '100vh',
          // the site header is transparent: the photo panel starts under it
          pt: { md: `${HEADER.H_DESKTOP}px` },
          boxSizing: 'border-box',
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 7fr)' },
          bgcolor: alpha(theme.palette.grey[500], 0.04),
        }}
      >
        {/* Trust panel (desktop) */}
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'flex-end',
            position: 'relative',
            px: { md: 5, lg: 8 },
            pt: 8,
            pb: 8,
            color: 'common.white',
            bgcolor: '#0b0d10',
            backgroundImage: `linear-gradient(to bottom, ${alpha('#0b0d10', 0.35)} 0%, ${alpha('#0b0d10', 0.92)} 65%), url(${COVER})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <Box sx={{ position: 'sticky', bottom: 64, maxWidth: 460 }}>
            <Typography component="p" sx={{ fontWeight: 800, fontSize: { md: 32, lg: 38 }, lineHeight: 1.2, mb: 2 }}>
              {s.title}
            </Typography>
            <Typography sx={{ color: 'grey.400', lineHeight: 1.7, mb: 4 }}>{s.text}</Typography>
            <TrustList points={s.points} dark />
            <Typography variant="body2" sx={{ color: 'grey.500', mt: 5 }}>
              {s.partner}{' '}
              <Link href={portalUrl('/auth/login', currentLang?.value)} sx={{ color: 'common.white', fontWeight: 600 }} underline="hover">
                {s.partnerLink}
              </Link>
            </Typography>
          </Box>
        </Box>

        {/* Form */}
        <Stack alignItems="center" justifyContent="center" sx={{ px: 2, pt: { xs: 12, md: 6 }, pb: { xs: 6, md: 10 } }}>
          {children}

          {/* Phones: short trust list under the form */}
          <Box sx={{ display: { md: 'none' }, width: 1, maxWidth: 460, mt: 4, px: 1 }}>
            <TrustList points={s.points} />
          </Box>
        </Stack>
      </Box>
    </>
  );
}

AuthBackgroundLayout.propTypes = {
  children: PropTypes.node,
};
