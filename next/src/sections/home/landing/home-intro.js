'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// "What is RENTS.ma?": the marketplace in a few lines, and its four promises (same promises as the
// trust box under booking forms; each one is true in the code, see why-rents.js).
const PROMISES = [
  { icon: 'solar:verified-check-bold-duotone', title: 'whyVerifiedTitle', text: 'whyVerifiedText' },
  { icon: 'solar:calendar-mark-bold-duotone', title: 'whyCancelTitle', text: 'whyCancelText' },
  { icon: 'solar:hand-money-bold-duotone', title: 'whyPayTitle', text: 'whyPayText' },
  { icon: 'solar:tag-price-bold-duotone', title: 'whyFeesTitle', text: 'whyFeesText' },
];

export default function HomeIntro() {
  const { t } = useTranslate();
  return (
    <Box
      component="section"
      sx={{ display: 'grid', gap: { xs: 4, md: 8 }, gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' }, alignItems: 'center' }}
    >
      <Box>
        <Typography variant="overline" sx={{ color: 'primary.main', letterSpacing: 1.2, display: 'block', mb: 1 }}>
          {t('homeIntroEyebrow')}
        </Typography>
        <Typography component="h2" variant="h3" sx={{ fontSize: { xs: 26, md: 34 }, lineHeight: 1.2, mb: 2 }}>
          {t('homeIntroTitle')}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>{t('homeIntroText')}</Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>{t('homeIntroText2')}</Typography>
      </Box>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' } }}>
        {PROMISES.map((p) => (
          <Stack
            key={p.title}
            spacing={1.25}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: 'background.paper',
              border: (theme) => `1px solid ${theme.palette.divider}`,
              transition: 'transform .2s ease, box-shadow .2s ease',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 16px 32px -16px rgba(16,24,40,.2)' },
            }}
          >
            <Box sx={{ width: 44, height: 44, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(30,144,255,0.1)', color: 'primary.main' }}>
              <Iconify icon={p.icon} width={24} />
            </Box>
            <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>{t(p.title)}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t(p.text)}</Typography>
          </Stack>
        ))}
      </Box>
    </Box>
  );
}
