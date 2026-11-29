'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Checkbox from '@mui/material/Checkbox';
import Grid from '@mui/material/Unstable_Grid2';
import TextField from '@mui/material/TextField';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { DashboardContent } from 'src/layouts/dashboard';
import { useAdminBooking, setBookingStatus } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { fDh, fDay } from './status';
import { ActivityList } from './activity-list';

// One booking (GET admin/bookings/{id}): customer, listing, company, dates, money, review and its
// history. rents.ma can settle a dispute: cancel it (with a reason, emailing both sides) or set it
// upcoming / active / completed.

const COLOR = { upcoming: 'info', starting_today: 'info', active: 'primary', ending_today: 'warning', overdue: 'error', completed: 'success', canceled: 'error', rejected: 'error', pending: 'warning' };
const ACTION = { upcoming: 'Mark upcoming', active: 'Mark active', completed: 'Mark completed', canceled: 'Cancel booking' };

function Row({ label, children }) {
  return (
    <Stack direction="row" spacing={1} sx={{ py: 0.5 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 120 }}>{label}</Typography>
      <Typography component="div" variant="body2" sx={{ wordBreak: 'break-word' }}>{children || '—'}</Typography>
    </Stack>
  );
}

Row.propTypes = { label: PropTypes.string, children: PropTypes.node };

export function BookingDetailView({ id }) {
  const { booking: b, loading, error } = useAdminBooking(id);
  const [target, setTarget] = useState(null); // status being set
  const [reason, setReason] = useState('');
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(false);

  if (loading) {
    return (
      <DashboardContent>
        <CircularProgress />
      </DashboardContent>
    );
  }
  if (error || !b) {
    return (
      <DashboardContent>
        <Typography color={error ? 'error' : 'text.secondary'} sx={{ mb: 2 }}>{error ? 'Could not load the booking.' : 'This booking does not exist.'}</Typography>
        <Button component={RouterLink} href={paths.dashboard.bookings} variant="outlined">Back to bookings</Button>
      </DashboardContent>
    );
  }

  const cancelling = target === 'canceled';
  const save = async () => {
    setBusy(true);
    try {
      const res = await setBookingStatus(b.id, { status: target, ...(cancelling ? { reason: reason.trim(), notify } : {}) });
      const emailed = res?.data?.emailed || [];
      toast.success(cancelling ? `Booking cancelled${emailed.length ? `. Emailed: ${emailed.join(' and ')}.` : '.'}` : `Booking marked ${target}.`);
      setTarget(null);
      setReason('');
    } catch (e) {
      const first = e?.errors && Object.values(e.errors)[0]?.[0];
      toast.error(first || e?.message || 'The change failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardContent maxWidth="xl">
      <Button component={RouterLink} href={paths.dashboard.bookings} size="small" color="inherit" sx={{ mb: 1, alignSelf: 'flex-start' }}>
        ← Bookings
      </Button>

      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'flex-start' }} spacing={2} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4">Booking #{b.id}</Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 1 }} alignItems="center" flexWrap="wrap" useFlexGap>
            <Label color={COLOR[b.status] || 'default'}>{b.status}</Label>
            <Label color={b.payment_status === 'paid' ? 'success' : 'default'}>{b.payment_status || 'payment —'}</Label>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Booked {fDay(b.created_at)} · updated {fDay(b.updated_at)}</Typography>
          </Stack>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {b.settable_statuses.filter((s) => s !== b.status).map((s) => (
            <Button key={s} size="small" variant={s === 'canceled' ? 'outlined' : 'soft'} color={s === 'canceled' ? 'error' : 'inherit'} onClick={() => { setReason(''); setNotify(true); setTarget(s); }}>
              {ACTION[s]}
            </Button>
          ))}
        </Stack>
      </Stack>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid xs={12} md={4}>
          <Card sx={{ height: 1 }}>
            <CardHeader title="Rental" />
            <Box sx={{ p: 3, pt: 2 }}>
              <Row label="Listing">{b.listing ? <Link component={RouterLink} href={paths.dashboard.listing(b.listing.id)}>{b.listing.title || 'Listing'}</Link> : null}</Row>
              <Row label="Dates">{`${fDay(b.start)} → ${fDay(b.end)}`}</Row>
              <Row label="People">{[b.persons, b.guests].filter(Boolean).join(' / ')}</Row>
              <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />
              <Row label="Total">{fDh(b.total)}</Row>
              <Row label="Paid">{fDh(b.total_paid)}</Row>
              <Row label="Payment">{[b.payment_method, b.payment_status].filter(Boolean).join(' · ')}</Row>
            </Box>
          </Card>
        </Grid>
        <Grid xs={12} md={4}>
          <Card sx={{ height: 1 }}>
            <CardHeader title="Customer" />
            <Box sx={{ p: 3, pt: 2 }}>
              <Row label="Name">{b.customer.name}</Row>
              <Row label="Email">{b.customer.email ? <Link href={`mailto:${b.customer.email}`}>{b.customer.email}</Link> : null}</Row>
              <Row label="Phone">{b.customer.phone ? <Link href={`tel:${b.customer.phone}`}>{b.customer.phone}</Link> : null}</Row>
              <Row label="Nationality">{b.customer.nationality}</Row>
              <Row label="Account">{b.customer.account_id ? <Link component={RouterLink} href={`${paths.dashboard.customers}?q=${encodeURIComponent(b.customer.email || b.customer.name || '')}&open=${b.customer.account_id}`}>Open the customer</Link> : 'Booked without an account'}</Row>
            </Box>
          </Card>
        </Grid>
        <Grid xs={12} md={4}>
          <Card sx={{ height: 1 }}>
            <CardHeader title="Company" />
            <Box sx={{ p: 3, pt: 2 }}>
              <Row label="Store">{b.store ? <Link component={RouterLink} href={paths.dashboard.company(b.store.id)}>{b.store.name || 'Company'}</Link> : null}</Row>
              <Row label="Email">{b.store?.email ? <Link href={`mailto:${b.store.email}`}>{b.store.email}</Link> : null}</Row>
              <Row label="Phone">{b.store?.phone ? <Link href={`tel:${b.store.phone}`}>{b.store.phone}</Link> : null}</Row>
              <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />
              <Row label="Review">{b.review ? `${'★'.repeat(b.review.rating)} ${b.review.status !== 'published' ? `(${b.review.status})` : ''}` : 'None'}</Row>
              {b.review?.text && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>“{b.review.text}”</Typography>}
            </Box>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 1.5 }}>History</Typography>
        <ActivityList type="booking" subject={b.id} compact />
      </Card>

      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => !busy && setTarget(null)}
        title={cancelling ? `Cancel booking #${b.id}?` : `Mark booking #${b.id} ${target}?`}
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {cancelling
                ? 'The dates become available again. Use this to settle a dispute, for example when the vehicle is not available.'
                : 'Only the status changes; nobody is emailed.'}
            </Typography>
            {cancelling && (
              <>
                <TextField autoFocus multiline minRows={3} label="Reason (sent to both if you notify)" value={reason} onChange={(e) => setReason(e.target.value)} inputProps={{ maxLength: 1000 }} />
                <FormControlLabel control={<Checkbox checked={notify} onChange={(e) => setNotify(e.target.checked)} />} label="Email the customer and the company" />
              </>
            )}
          </Stack>
        }
        action={
          <Button variant="contained" color={cancelling ? 'error' : 'primary'} disabled={busy || (cancelling && reason.trim().length < 5)} onClick={save}>
            {busy ? 'Saving…' : cancelling ? 'Cancel booking' : 'Confirm'}
          </Button>
        }
      />
    </DashboardContent>
  );
}

BookingDetailView.propTypes = { id: PropTypes.string };
