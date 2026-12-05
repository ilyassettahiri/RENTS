'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// The four promises (verified companies, free cancellation, pay at pickup, no fees) as a slim
// strip in the page content. They were under the booking box, which made it too tall to stay in
// view while scrolling. Same texts as why-rents.js (each promise is true in the code).
const ITEMS = [
  { icon: 'solar:verified-check-bold-duotone', title: 'trustVerifiedTitle', text: 'trustVerifiedShort' },
  { icon: 'solar:calendar-mark-bold-duotone', title: 'whyCancelTitle', text: 'trustCancelShort' },
  { icon: 'solar:hand-money-bold-duotone', title: 'whyPayTitle', text: 'trustPayShort' },
  { icon: 'solar:tag-price-bold-duotone', title: 'whyFeesTitle', text: 'trustFeesShort' },
];

const START_TEXTS = {
  whyCancelTitle: { text: 'trustCancelShortStart' },
  whyPayTitle: { title: 'whyPayTitleStart' },
};

// start: activities, tours and services (they start on site, there is no pickup)
export default function TrustStrip({ start = false }) {
  const { t } = useTranslate();
  const items = start
    ? ITEMS.map((it) => ({ ...it, ...(START_TEXTS[it.title] || {}) }))
    : ITEMS;
  return (
    <Box
      component="section"
      aria-label={t('trustStripLabel')}
      sx={{
        display: 'grid',
        gap: { xs: 1.5, md: 2 },
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
        p: { xs: 2, md: 2.5 },
        mb: { xs: 6, md: 8 },
        borderRadius: 3,
        bgcolor: 'rgba(30, 144, 255, 0.05)',
        border: '1px solid rgba(30, 144, 255, 0.15)',
      }}
    >
      {items.map((it) => (
        <Box key={it.title} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, minWidth: 0 }}>
          <Iconify icon={it.icon} width={22} sx={{ color: 'primary.main', flexShrink: 0, mt: '1px' }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.3 }}>{t(it.title)}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.4 }}>{t(it.text)}</Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

TrustStrip.propTypes = {
  start: PropTypes.bool,
};
