'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import Iconify from 'src/components/iconify';
import { RouterLink } from 'src/routes/components';
import { paths as getPaths } from 'src/routes/paths';
import { useTranslate } from 'src/locales/use-locales';

// How payment works on RENTS.ma. This page used to show demo saved cards from the design template
// ("Paypal **** 1234", "Mastercard **** 5678 Primary"...) to every customer, as if their cards were
// stored here. Rentals are paid to the rental provider; RENTS.ma stores no card.

const STEPS = [
  {
    icon: 'solar:calendar-mark-bold-duotone',
    title: 'Book online',
    text: 'Choose your dates and send your booking. You pay nothing on RENTS.ma when you book.',
  },
  {
    icon: 'solar:hand-money-bold-duotone',
    title: 'Pay the company',
    text: 'Pay at pickup, at delivery or on site, in cash or as agreed with the company (for example a bank transfer). Ask for a receipt.',
  },
  {
    icon: 'solar:shield-check-bold-duotone',
    title: 'No card stored',
    text: 'RENTS.ma does not keep any card details. Never share a card number or a code by message.',
  },
];

export default function DashboardPaymentView() {
  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang?.value || 'en');

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 1 }}>
        {t('Payment')}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
        {t('How paying for a rental works on RENTS.ma.')}
      </Typography>

      <Stack spacing={2}>
        {STEPS.map((step) => (
          <Paper
            key={step.title}
            variant="outlined"
            sx={{ p: 2.5, display: 'flex', gap: 2, alignItems: 'flex-start', borderRadius: 2 }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                borderRadius: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                color: 'primary.main',
              }}
            >
              <Iconify icon={step.icon} width={26} />
            </Box>
            <Box>
              <Typography variant="subtitle1">{t(step.title)}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {t(step.text)}
              </Typography>
            </Box>
          </Paper>
        ))}
      </Stack>

      <Button
        component={RouterLink}
        href={paths.eCommerce.reservations}
        variant="contained"
        sx={{ mt: 4 }}
        startIcon={<Iconify icon="carbon:document" />}
      >
        {t('See my reservations and amounts due')}
      </Button>
    </Box>
  );
}
