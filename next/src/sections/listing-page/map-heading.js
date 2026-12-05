'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// Heading above the map on listing, activity and tour pages (the map had no title or address).

// start: activities and tours, met at a meeting point (nothing is picked up)
export default function MapHeading({ address, city, sx, start = false }) {
  const { t } = useTranslate();
  const cityLabel = city ? String(city).charAt(0).toUpperCase() + String(city).slice(1) : null;
  const place = [address, cityLabel && !String(address || '').toLowerCase().includes(String(city).toLowerCase()) ? cityLabel : null]
    .filter(Boolean)
    .join(', ');

  return (
    <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ mb: 2.5, ...sx }}>
      <Box
        sx={{
          width: 44,
          height: 44,
          flexShrink: 0,
          borderRadius: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'primary.main',
          bgcolor: 'rgba(30,144,255,0.1)',
        }}
      >
        <Iconify icon="solar:map-point-bold-duotone" width={24} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: 22, md: 26 }, lineHeight: 1.25 }}>
          {t('mapTitle')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
          {place ? `${place} · ${t(start ? 'mapTextStart' : 'mapText')}` : t(start ? 'mapTextStart' : 'mapText')}
        </Typography>
      </Box>
    </Stack>
  );
}

MapHeading.propTypes = {
  start: PropTypes.bool,
  address: PropTypes.string,
  city: PropTypes.string,
  sx: PropTypes.object,
};
