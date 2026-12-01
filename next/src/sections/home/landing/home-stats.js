'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

const COMPANIES_SHOWN_FROM = 10;

// Key numbers of the marketplace, right under the hero. Only numbers we know are shown.
export default function HomeStats({ stats }) {
  const { t } = useTranslate();
  // While there are few companies (launch), "2 verified rental companies" looked thin: show the
  // number of offers instead, all from verified companies. Companies again from 10 on.
  const companies = Number(stats?.companies) || 0;
  const first =
    companies < COMPANIES_SHOWN_FROM && Number(stats?.offers) > 0
      ? { n: stats.offers, label: t('homeStatOffers', { count: Number(stats.offers) }), icon: 'solar:verified-check-bold-duotone' }
      : { n: stats?.companies, label: t('homeStatCompanies', { count: companies }), icon: 'solar:verified-check-bold-duotone' };
  const items = [
    first,
    { n: stats?.cities, label: t('homeStatCities', { count: Number(stats?.cities) || 0 }), icon: 'solar:map-point-wave-bold-duotone' },
    { n: stats?.categories, label: t('homeStatCategories', { count: Number(stats?.categories) || 0 }), icon: 'solar:widget-5-bold-duotone' },
    { n: '0', label: t('homeStatFees'), icon: 'solar:tag-price-bold-duotone' },
  ].filter((it) => it.n !== null && it.n !== undefined && it.n !== 0);

  if (items.length < 2) return null;

  return (
    <Box
      component="section"
      aria-label={t('homeStatsLabel')}
      sx={{
        display: 'grid',
        gap: { xs: 1.5, md: 2 },
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${items.length}, 1fr)` },
        p: { xs: 2, md: 3 },
        borderRadius: 4,
        bgcolor: 'background.paper',
        boxShadow: '0 24px 48px -16px rgba(16, 24, 40, 0.18)',
        border: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      {items.map((it) => (
        <Box key={it.label} sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', sm: 'center' }, gap: { xs: 1, sm: 1.5 }, p: { xs: 1, md: 1.5 } }}>
          <Box sx={{ width: { xs: 36, sm: 44 }, height: { xs: 36, sm: 44 }, borderRadius: 2, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(30,144,255,0.1)', color: 'primary.main' }}>
            <Iconify icon={it.icon} width={24} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: 20, md: 26 }, lineHeight: 1.1 }}>{it.n}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.3 }}>{it.label}</Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

HomeStats.propTypes = { stats: PropTypes.object };
