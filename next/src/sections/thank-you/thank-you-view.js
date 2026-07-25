'use client';

import { useEffect, useMemo, useContext } from 'react';
import PropTypes from 'prop-types';
import { useQuery } from '@tanstack/react-query';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';

import { RouterLink } from 'src/routes/components';
import { useRouter } from 'src/routes/hooks';
import { useTranslate } from 'src/locales/use-locales';

import Map from 'src/components/map';
import Iconify from 'src/components/iconify';
import CrudService from 'src/services/cruds-service';
import { AuthContext } from 'src/context/AuthContextProvider';

import ThankYouSummarySkeleton from 'src/sections/thank-you/thank-you-summary-skeleton';
import ThankYouSummary from './thank-you-summary';

export default function ThankYouView({ params }) {
  const { checkout_id } = params;
  const router = useRouter();
  const { t } = useTranslate();

  // 1. Check authentication status
  const { isAuthenticated } = useContext(AuthContext);

  const { data: thankyouData, isLoading, error: thankyouError } = useQuery({
    queryKey: ['thankYou', checkout_id],
    queryFn: () => CrudService.getThankYou(checkout_id),
  });

  useEffect(() => {
    if (thankyouData) {
      console.log('Thank You Data:', thankyouData);
    }
  }, [thankyouData]);

  const reservationData = useMemo(() => {
    if (thankyouError) return null;
    return thankyouData?.data || null;
  }, [thankyouData, thankyouError]);

  return (
    <Container maxWidth="false"

      sx={{

        pb: 6,
        paddingLeft: {xs: '8px', lg: '80px' },
        paddingRight: {xs: '8px', lg: '80px' },

      }}

    >
      <Stack spacing={1} alignItems="center" sx={{ mb: 4 }}>
        <Box sx={{ fontSize: 64 }}>🎉</Box>
        <Typography variant="h1" fontWeight="bold">
          {t('Reservation Confirmed!')}
        </Typography>

      </Stack>



      <Box
        display="grid"
        gap={4}
        gridTemplateColumns={{
          xs: 'repeat(1, 1fr)',
          md: '3fr 2fr',
        }}
        sx={{ alignItems: 'flex-start' }}
      >
        {isLoading ? (
          <ThankYouSummarySkeleton />
        ) : (
          reservationData && <ThankYouSummary reservation={reservationData} />
        )}

              {/* 2. Guest Customer Account & Tracking Banner */}


        <Stack spacing={3}>

          {thankyouData && (
            <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden', height: 340 }}>
              <Map offices={thankyouData?.data} />
            </Paper>
          )}
        </Stack>




      </Box>


      {/* 3. Action Buttons tailored to Auth State */}
      <Stack spacing={2} direction={{ xs: 'column', sm: 'row' }} justifyContent="center" sx={{ mt: 8 }}>
        <Button
          component={RouterLink}
          href="/"
          variant="outlined"
          size="large"
          color="inherit"
          startIcon={<Iconify icon="carbon:chevron-left" />}
          sx={{ px: 4 }}
        >
          {t('Back Home')}
        </Button>

        {isAuthenticated ? (
          <Button
            component={RouterLink}
            href="/en/dashboard/reservations"
            variant="contained"
            size="large"
            color="primary"
            startIcon={<Iconify icon="carbon:list-checked" />}
            sx={{ px: 4 }}
          >
            {t('My Reservations')}
          </Button>
        ) : (
          <Button
            variant="contained"
            size="large"
            color="primary"
            startIcon={<Iconify icon="carbon:document-download" />}
            sx={{ px: 4 }}
          >
            {t('Download Voucher')}
          </Button>
        )}
      </Stack>
    </Container>
  );
}

ThankYouView.propTypes = {
  params: PropTypes.shape({
    checkout_id: PropTypes.string.isRequired,
  }).isRequired,
};
