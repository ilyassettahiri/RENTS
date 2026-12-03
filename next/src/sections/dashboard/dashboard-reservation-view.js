'use client';

import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import CrudService from "src/services/cruds-service";
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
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
import { ReportLink } from 'src/sections/components/report/report-dialog';
import AddToCalendar from 'src/sections/thank-you/add-to-calendar';

export default function DashboardReservationPage({ params }) {
  const { id } = params;
  const { currentLang, t } = useTranslate();
  const queryClient = useQueryClient();
  // Cancel booking (customer), allowed by the server until 24h before pickup
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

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
      canCancel: Boolean(attrs.can_cancel),
      paymentMethod: attrs.payment_method || 'Direct Payment',
      total: Number(attrs.total) || 0,
      // what the company has recorded as paid so far (0 until pickup). It was used as the "Total",
      // so every new booking showed "Total 0 MAD" (2026-12-03).
      totalPaid: Number(attrs.total_paid) || 0,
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
        {t('Failed to load reservation details. Please try again.')}
      </Typography>
    );
  }

  const confirmCancel = async () => {
    setCancelling(true);
    setCancelError('');
    try {
      await CrudService.cancelCustomerReservation(reservationData.id, cancelReason.trim());
      setCancelOpen(false);
      queryClient.invalidateQueries({ queryKey: ['reservation-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['customer-reservations'] });
    } catch (e) {
      setCancelError(t(e?.message || 'The booking could not be cancelled. Please try again.'));
    } finally {
      setCancelling(false);
    }
  };

  const notStarted = ['pending', 'upcoming'].includes(String(reservationData.status).toLowerCase());

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        {t('Booking #{{id}}', { id: reservationData.id })}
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
            listingTitle={reservationData.listing?.title}
            reservationId={reservationData.id}
          />

          {/* Customers could not cancel at all (only the seller could) */}
          {reservationData.canCancel && (
            <Button fullWidth color="error" variant="outlined" sx={{ mt: 2 }} onClick={() => setCancelOpen(true)}>
              {t('Cancel booking')}
            </Button>
          )}
          {!reservationData.canCancel && notStarted && (
            <Typography variant="caption" sx={{ display: 'block', mt: 2, color: 'text.secondary' }}>
              {t('Less than 24 hours before pickup: to change or cancel, contact the rental company.')}
            </Typography>
          )}

          {/* Pickup to return in the traveller's calendar, not for cancelled bookings */}
          {!['canceled', 'cancelled', 'rejected'].includes(String(reservationData.status).toLowerCase()) && (
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
              <AddToCalendar
                bookingId={reservationData.id}
                title={reservationData.listing?.title}
                start={reservationData.reservationStart}
                end={reservationData.reservationEnd}
                company={reservationData.seller?.name}
                phone={reservationData.seller?.phone}
                address={reservationData.seller?.address}
              />
            </Box>
          )}

          {/* A problem with the company (no-show, other price asked...): tell the RENTS.ma team.
              The booking number is sent too; the server links it only if it is this traveller's booking. */}
          {reservationData.listing?.id && (
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <ReportLink
                target={{ listing_id: reservationData.listing.id, reservation_id: reservationData.id }}
                source="listing"
                title={reservationData.seller?.name || reservationData.listing?.title}
                label={t('reportBooking')}
              />
            </Box>
          )}
        </Grid>
      </Grid>

      <Dialog open={cancelOpen} onClose={() => !cancelling && setCancelOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{t('Cancel this booking?')}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            {t('The company will be told by email and the dates will be freed. This cannot be undone.')}
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label={t('Reason (optional)')}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value.slice(0, 255))}
          />
          {cancelError && <Alert severity="error" sx={{ mt: 2 }}>{cancelError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelOpen(false)} disabled={cancelling}>
            {t('Keep my booking')}
          </Button>
          <Button color="error" variant="contained" onClick={confirmCancel} disabled={cancelling}>
            {cancelling ? t('Cancelling...') : t('Cancel booking')}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
}

DashboardReservationPage.propTypes = {
  params: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  }).isRequired,
};
