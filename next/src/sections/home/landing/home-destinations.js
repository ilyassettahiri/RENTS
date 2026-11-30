'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { inCityFr, formatLabel } from 'src/utils/listing-seo';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

import SectionHeading from './section-heading';

// "Popular destinations": cities that have listings (most categories first), each to its city page.
export default function HomeDestinations({ byCity }) {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';
  const cities = Object.entries(byCity || {})
    .filter(([city, cats]) => city && city !== 'morocco' && (cats || []).length)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .slice(0, 8);
  if (cities.length < 2) return null;

  return (
    <Box component="section">
      <SectionHeading eyebrow={t('homeDestEyebrow')} title={t('homeDestTitle')} text={t('homeDestText')} />
      <Box sx={{ display: 'grid', gap: { xs: 1.5, md: 2 }, gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${Math.min(cities.length, 4)}, 1fr)` } }}>
        {cities.map(([city, cats]) => (
          <Box
            key={city}
            component={RouterLink}
            href={`/${lang}/${city}`}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              p: { xs: 2, md: 2.5 },
              borderRadius: 3,
              textDecoration: 'none',
              color: 'text.primary',
              bgcolor: 'background.paper',
              border: (theme) => `1px solid ${theme.palette.divider}`,
              transition: 'border-color .2s ease, transform .2s ease',
              '&:hover': { borderColor: 'primary.main', transform: 'translateY(-2px)' },
            }}
          >
            <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(30,144,255,0.1)', color: 'primary.main' }}>
              <Iconify icon="solar:map-point-wave-bold-duotone" width={22} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
                {lang === 'fr' ? inCityFr(city).replace(/^(à|au|aux|en) /, '') : formatLabel(city)}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>{t('homeDestCount', { count: cats.length })}</Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

HomeDestinations.propTypes = { byCity: PropTypes.object };
