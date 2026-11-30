'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// "Why book on RENTS.ma": the four promises a traveller needs before booking with a site they
// don't know. Each one is true in the code: companies verified before listing (store approval
// needs approved documents), free cancellation until 24 h before (customer cancel route), nothing
// paid online (checkout only offers "pay the provider"), no booking fee (total = price x days).
// "full" on the home page, "compact" under the booking box of a listing.

const ITEMS = [
  { icon: 'solar:verified-check-bold-duotone', title: 'whyVerifiedTitle', text: 'whyVerifiedText' },
  { icon: 'solar:calendar-mark-bold-duotone', title: 'whyCancelTitle', text: 'whyCancelText' },
  { icon: 'solar:hand-money-bold-duotone', title: 'whyPayTitle', text: 'whyPayText' },
  { icon: 'solar:tag-price-bold-duotone', title: 'whyFeesTitle', text: 'whyFeesText' },
];

export default function WhyRents({ variant = 'full', sx }) {
  const { t } = useTranslate();

  if (variant === 'compact') {
    return (
      <Stack spacing={1.25} sx={{ mt: 2, p: 2, borderRadius: 2, border: (theme) => `1px solid ${theme.palette.divider}`, ...sx }}>
        {ITEMS.map((it) => (
          <Stack key={it.title} direction="row" spacing={1.25} alignItems="flex-start">
            <Iconify icon={it.icon} width={20} sx={{ color: 'primary.main', flexShrink: 0, mt: '2px' }} />
            <Typography variant="body2">
              <Box component="span" sx={{ fontWeight: 600 }}>{t(it.title)}</Box>
              {' · '}
              <Box component="span" sx={{ color: 'text.secondary' }}>{t(it.text)}</Box>
            </Typography>
          </Stack>
        ))}
      </Stack>
    );
  }

  return (
    <Container sx={{ py: { xs: 6, md: 8 }, ...sx }}>
      <Typography component="h2" variant="h3" sx={{ textAlign: 'center', mb: { xs: 4, md: 5 } }}>
        {t('whyTitle')}
      </Typography>
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' } }}>
        {ITEMS.map((it) => (
          <Stack key={it.title} spacing={1.5} sx={{ p: 3, borderRadius: 2, bgcolor: 'background.neutral', textAlign: { xs: 'left', md: 'center' }, alignItems: { xs: 'flex-start', md: 'center' } }}>
            <Iconify icon={it.icon} width={36} sx={{ color: 'primary.main' }} />
            <Typography component="h3" variant="h6">{t(it.title)}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t(it.text)}</Typography>
          </Stack>
        ))}
      </Box>
    </Container>
  );
}

WhyRents.propTypes = { variant: PropTypes.oneOf(['full', 'compact']), sx: PropTypes.object };
