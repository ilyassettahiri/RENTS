'use client';

import { useMemo } from 'react';
import PropTypes from 'prop-types';
import CrudService from "src/services/cruds-service";
import { useQuery } from '@tanstack/react-query';
import { useTranslate } from 'src/locales/use-locales';

import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { OrderDetailsInfo } from 'src/sections/reservation-detail/order-details-info';
import { OrderDetailsItems } from 'src/sections/reservation-detail/order-details-item';

export default function DashboardReservationPage({ params }) {
  const { id } = params;
  const { currentLang } = useTranslate();

  const { data: rawOrderResponse, isLoading: isOrderLoading, error: orderError } = useQuery({
    queryKey: ['reservation-detail', id],
    queryFn: () => CrudService.getCustomerReservation(id),
  });

  // 🎯 Extract JSON:API response attributes safely
  const reservationData = useMemo(() => {
    if (!rawOrderResponse) return null;

    // Unwraps response if returned as { data: { id, attributes: {...} } } or Axios response
    const root = rawOrderResponse.data?.data || rawOrderResponse.data || rawOrderResponse;
    const attrs = root.attributes || root;

    return {
      id: root.id || attrs.id || id,
      checkout_id: attrs.checkout_id,
      status: attrs.status || 'pending',
      paymentMethod: attrs.payment_method || 'Direct Payment',
      total: attrs.total || 0,
      totalPaid: attrs.total_paid ?? attrs.total ?? 0,
      reservationStart: attrs.reservationstart,
      reservationEnd: attrs.reservationsend,
      createdAt: attrs.created_at,
      customer: attrs.customer_info || {},
      listing: attrs.listing || null,
      seller: attrs.listing?.seller || null,
    };
  }, [rawOrderResponse, id]);

  if (isOrderLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (orderError || !reservationData) {
    return (
      <Typography variant="h6" color="error" sx={{ mt: 3, textAlign: 'center' }}>
        Failed to load reservation details. Please try again.
      </Typography>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Reservation #{reservationData.id}
      </Typography>

      <Grid container spacing={3}>
        <Grid xs={12} md={8}>
          <Stack spacing={3}>
            {/* ⚡ Pass exact props expected by OrderDetailsItems */}
            <OrderDetailsItems
              listing={reservationData.listing}
              total={reservationData.total}
              totalPaid={reservationData.totalPaid}
              reservationStart={reservationData.reservationStart}
              reservationEnd={reservationData.reservationEnd}
            />


          </Stack>
        </Grid>

        <Grid xs={12} md={4}>
          <OrderDetailsInfo
            customer={reservationData.customer}
            seller={reservationData.seller}
            paymentMethod={reservationData.paymentMethod}
            status={reservationData.status}
          />
        </Grid>
      </Grid>
    </LocalizationProvider>
  );
}

DashboardReservationPage.propTypes = {
  params: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  }).isRequired,
};
