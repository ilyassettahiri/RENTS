'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

import SectionHeading from './section-heading';

// "How it works" in three steps (true to the site: guest checkout without a card, the company is
// paid at pickup).
const STEPS = [
  { icon: 'solar:magnifer-bold-duotone', title: 'homeStep1Title', text: 'homeStep1Text' },
  { icon: 'solar:calendar-add-bold-duotone', title: 'homeStep2Title', text: 'homeStep2Text' },
  { icon: 'solar:key-minimalistic-square-bold-duotone', title: 'homeStep3Title', text: 'homeStep3Text' },
];

// Activities, tours, services: nothing is picked up, the customer meets the company on site
const STEPS_START = [
  STEPS[0],
  STEPS[1],
  { icon: 'solar:map-point-bold-duotone', title: 'homeStep3TitleStart', text: 'homeStep3TextStart' },
];

export default function HomeHowItWorks({ start = false }) {
  const { t } = useTranslate();
  const steps = start ? STEPS_START : STEPS;
  return (
    <Box component="section">
      <SectionHeading eyebrow={t('homeHowEyebrow')} title={t('homeHowTitle')} center />
      <Box sx={{ display: 'grid', gap: { xs: 2, md: 3 }, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, counterReset: 'step' }}>
        {steps.map((s, i) => (
          <Box key={s.title} sx={{ position: 'relative', p: { xs: 3, md: 4 }, borderRadius: 3, bgcolor: 'background.paper', border: (theme) => `1px solid ${theme.palette.divider}` }}>
            <Typography sx={{ position: 'absolute', top: 16, right: 20, fontSize: 48, fontWeight: 800, lineHeight: 1, color: 'rgba(30,144,255,0.12)' }} aria-hidden="true">
              {i + 1}
            </Typography>
            <Box sx={{ width: 52, height: 52, borderRadius: '50%', mb: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'primary.main', color: 'common.white' }}>
              <Iconify icon={s.icon} width={26} />
            </Box>
            <Typography component="h3" variant="h6" sx={{ mb: 1 }}>{t(s.title)}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t(s.text)}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

HomeHowItWorks.propTypes = {
  start: PropTypes.bool,
};
