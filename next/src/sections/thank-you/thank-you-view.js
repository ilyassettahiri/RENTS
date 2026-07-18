'use client';

import { useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useQuery } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';

import { RouterLink } from 'src/routes/components';
import Map from 'src/components/map';
import Iconify from 'src/components/iconify';
import CrudService from 'src/services/cruds-service';
import ThankYouSummarySkeleton from 'src/sections/thank-you/thank-you-summary-skeleton';
import ThankYouSummary from './thank-you-summary';

export default function ThankYouView({ params }) {
  const { checkout_id } = params;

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
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack spacing={1} alignItems="center" sx={{ mb: 5 }}>
        <Box sx={{ fontSize: 64 }}>🎉</Box>
        <Typography variant="h3" fontWeight="bold">Reservation Confirmed!</Typography>
        <Typography variant="body1" color="text.secondary">
          Your booking reference is: <Box component="span" sx={{ fontWeight: 'bold', color: 'text.primary', fontFamily: 'monospace' }}>{checkout_id}</Box>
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

        <Stack spacing={3}>
          <Typography variant="h6" fontWeight="bold">Drop-off & Location Details</Typography>
          {thankyouData && (
            <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden', height: 340 }}>
              <Map offices={thankyouData?.data} />
            </Paper>
          )}
        </Stack>
      </Box>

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
          Back Home
        </Button>

        <Button
          variant="contained"
          size="large"
          color="primary"
          startIcon={<Iconify icon="carbon:document-download" />}
          sx={{ px: 4 }}
        >
          Download Voucher
        </Button>
      </Stack>
    </Container>
  );
}

ThankYouView.propTypes = {
  params: PropTypes.shape({
    checkout_id: PropTypes.string.isRequired,
  }).isRequired,
};
