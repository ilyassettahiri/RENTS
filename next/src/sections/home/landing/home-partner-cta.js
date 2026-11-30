'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// For rental companies: dark band (same black as the footer) to the "Become a partner" page.
export default function HomePartnerCta() {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';
  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 4,
        p: { xs: 4, md: 7 },
        bgcolor: '#0b0d10',
        color: 'common.white',
        backgroundImage: 'radial-gradient(circle at 85% 20%, rgba(30,144,255,0.35), transparent 45%)',
      }}
    >
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems={{ md: 'center' }} justifyContent="space-between">
        <Box sx={{ maxWidth: 640 }}>
          <Typography variant="overline" sx={{ color: '#4da3ff', letterSpacing: 1.2 }}>{t('homePartnerEyebrow')}</Typography>
          <Typography component="h2" variant="h3" sx={{ fontSize: { xs: 26, md: 34 }, lineHeight: 1.2, mt: 1, mb: 2 }}>{t('homePartnerTitle')}</Typography>
          <Typography sx={{ color: '#c4cbd5' }}>{t('homePartnerText')}</Typography>
        </Box>
        <Button
          component={RouterLink}
          href={lang === 'fr' ? '/fr/partners' : '/partners'}
          size="large"
          variant="contained"
          endIcon={<Iconify icon="solar:arrow-right-linear" />}
          sx={{ flexShrink: 0, px: 4, py: 1.5, borderRadius: 2, bgcolor: 'common.white', color: '#0b0d10', fontWeight: 700, '&:hover': { bgcolor: 'grey.200' } }}
        >
          {t('homePartnerButton')}
        </Button>
      </Stack>
    </Box>
  );
}
