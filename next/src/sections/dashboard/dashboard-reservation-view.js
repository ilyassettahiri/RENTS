'use client';

import PropTypes from 'prop-types';
import { useMemo, useState, useContext } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { RouterLink } from 'src/routes/components';
import { paths as getPaths } from 'src/routes/paths';

import CrudService from "src/services/cruds-service";
import { startsOnSite } from 'src/utils/price-display';

import { useTranslate } from 'src/locales/use-locales';
import { AuthContext } from 'src/context/AuthContextProvider';

import AddToCalendar from 'src/sections/thank-you/add-to-calendar';
import { ReportLink } from 'src/sections/components/report/report-dialog';
import { OrderDetailsInfo } from 'src/sections/reservation-detail/order-details-info';
import { OrderDetailsItems } from 'src/sections/reservation-detail/order-details-item';

export default function DashboardReservationPage({ params }) {
  const { id } = params;
  const { currentLang, t } = useTranslate();
  const queryClient = useQueryClient();
  // Cancel booking (customer), allowed by the server until 24h before pickup
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const { user } = useContext(AuthContext);
  const signedInEmail = user?.attributes?.email ?? user?.email ?? '';
  const { data: rawOrderResponse, isLoading: isOrderLoading, error: orderError, refetch, isFetching } = useQuery({
    queryKey: ['reservation-detail', id],
    queryFn: () => CrudService.getCustomerReservation(id),
    // Not in this account (404/403): asking again can't help, and 3 retries kept the spinner ~7 s
    retry: (count, err) => ![403, 404].includes(err?.httpStatus) && count < 2,
  });
  const notInAccount = [403, 404].includes(orderError?.httpStatus);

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
      persons: attrs.persons ?? null,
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
    const lang = currentLang?.value === 'en' ? 'en' : 'fr';
    // A booking made with another email (e.g. the link from the confirmation email opened while
    // signed in to a different account) said "Please try again", which could never work.
    if (notInAccount) {
      return (
        <Stack spacing={2} alignItems="center" sx={{ mt: 4, mb: 6, px: 2, textAlign: 'center', maxWidth: 520, mx: 'auto' }}>
          <Typography variant="h5">{t('This booking is not in this account')}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {signedInEmail
              ? t('You are signed in as {{email}}. A booking belongs to the email used to book it: sign in with that email to see it.', { email: signedInEmail })
              : t('A booking belongs to the email used to book it: sign in with that email to see it.')}
          </Typography>
          <Button component={RouterLink} href={getPaths(lang).eCommerce.reservations} variant="contained">
            {t('See my bookings')}
          </Button>
        </Stack>
      );
    }
    return (
      <Stack spacing={2} alignItems="center" sx={{ mt: 4, mb: 6, px: 2, textAlign: 'center' }}>
        <Typography variant="h6" color="error">
          {t('Failed to load reservation details. Please try again.')}
        </Typography>
        {/* "Please try again" had nothing to press */}
        <Button variant="outlined" onClick={() => refetch()} disabled={isFetching}>
          {t('Try again')}
        </Button>
      </Stack>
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
              persons={reservationData.persons}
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
            onSite={startsOnSite(reservationData.listing?.category)}
          />

          {/* Customers could not cancel at all (only the seller could) */}
          {reservationData.canCancel && (
            <Button fullWidth color="error" variant="outlined" sx={{ mt: 2 }} onClick={() => setCancelOpen(true)}>
              {t('Cancel booking')}
            </Button>
          )}
          {!reservationData.canCancel && notStarted && (
            <Typography variant="caption" sx={{ display: 'block', mt: 2, color: 'text.secondary' }}>
              {t(startsOnSite(reservationData.listing?.category)
                ? 'Less than 24 hours before the start: to change or cancel, contact the company.'
                : 'Less than 24 hours before pickup: to change or cancel, contact the rental company.')}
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
                onSite={startsOnSite(reservationData.listing?.category)}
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
            {/* Activities, tours, services take several bookings per date: no dates to free */}
            {t(startsOnSite(reservationData.listing?.category)
              ? 'The company will be told by email. This cannot be undone.'
              : 'The company will be told by email and the dates will be freed. This cannot be undone.')}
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
