'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  rejectStore,
  remindStore,
  approveStore,
  suspendStore,
  useAdminStores,
  useAdminSettings,
  recordStorePayment,
} from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { fDh, fDay, APPROVAL, subscriptionLabel } from './status';

// rents.ma companies (stores): approve / reject / suspend, record a payment, send a reminder.
// Every decision emails the company (Laravel StoreReviewMail / SubscriptionMail).

const TABS = [
  { value: 'pending_review', label: 'Waiting for review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'suspended', label: 'Suspended' },
  { value: '', label: 'All' },
];
// Amount pre-filled with the monthly price (Settings) × months; it can still be changed
const emptyPayment = (price) => ({ amount: String(price), months: '1', method: 'bank_transfer', reference: '' });

function errorText(e, fallback) {
  const first = e?.errors && Object.values(e.errors)[0]?.[0];
  return first || e?.message || fallback;
}

function Row({ label, value }) {
  return (
    <Stack direction="row" spacing={1} sx={{ py: 0.25 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 130 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
        {value || '—'}
      </Typography>
    </Stack>
  );
}

Row.propTypes = { label: PropTypes.string, value: PropTypes.node };

export function CompaniesView() {
  const [tab, setTab] = useState('pending_review');
  const { stores, pendingCount, storesLoading, storesError } = useAdminStores(tab);
  const [busy, setBusy] = useState(null);
  const [reasonFor, setReasonFor] = useState(null); // { store, action: 'reject' | 'suspend' }
  const [reason, setReason] = useState('');
  const [payFor, setPayFor] = useState(null);
  const { settings } = useAdminSettings();
  const price = settings?.price || 200;
  const [payment, setPayment] = useState(emptyPayment(price));

  const run = async (store, fn, done) => {
    setBusy(store.id);
    try {
      await fn();
      toast.success(done);
      return true;
    } catch (e) {
      toast.error(errorText(e, 'The action failed.'));
      return false;
    } finally {
      setBusy(null);
    }
  };

  const name = (store) => store.attributes.name || 'This store';

  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 1 }}>
        Companies
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        A company&apos;s listings appear on rents.ma only once its store is approved. Every decision emails the company.
      </Typography>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3 }}>
        {TABS.map((t) => (
          <Tab
            key={t.value || 'all'}
            value={t.value}
            label={t.value === 'pending_review' && pendingCount ? `${t.label} (${pendingCount})` : t.label}
          />
        ))}
      </Tabs>

      {storesLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}
      {storesError && <Typography color="error">Could not load the companies.</Typography>}
      {!storesLoading && !storesError && stores.length === 0 && (
        <Card sx={{ p: 3 }}>
          <Typography sx={{ color: 'text.secondary' }}>
            {tab === 'pending_review' ? 'No company is waiting for review.' : 'No company here.'}
          </Typography>
        </Card>
      )}

      <Grid container spacing={3}>
        {stores.map((store) => {
          const a = store.attributes;
          const approval = APPROVAL[a.admin_status] || { label: a.admin_status, color: 'default' };
          const sub = subscriptionLabel(a);
          const paying = a.subscription_status !== 'free';
          const isBusy = busy === store.id;

          return (
            <Grid key={store.id} xs={12} lg={6}>
              <Card sx={{ p: 3, height: 1, display: 'flex', flexDirection: 'column' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} sx={{ mb: 2 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" sx={{ wordBreak: 'break-word' }}>
                      {a.name || 'Unnamed store'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Applied {fDay(a.created_at)} · {a.listings_count} listings
                    </Typography>
                  </Box>
                  <Stack spacing={0.5} alignItems="flex-end">
                    <Label color={approval.color}>{approval.label}</Label>
                    {a.admin_status === 'approved' && <Label color={sub.color}>{sub.label}</Label>}
                  </Stack>
                </Stack>

                <Row label="Owner" value={a.owner ? `${a.owner.name} · ${a.owner.email}` : null} />
                <Row label="Phone" value={a.phone || a.owner?.phone} />
                <Row label="Store email" value={a.email} />
                <Row label="City" value={a.city} />
                <Row label="Category" value={a.category} />
                <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />
                <Row label="Patente / ICE" value={[a.patente_number, a.legal_document].filter(Boolean).join(' · ')} />
                <Row label="CIN / passport" value={a.cin_passport} />
                {a.admin_status === 'approved' && paying && (
                  <Row label={a.subscription_status === 'trial' ? 'Free month until' : 'Paid until'} value={fDay(a.subscription_ends_at)} />
                )}
                {a.payments?.length > 0 && (
                  <Row
                    label="Last payments"
                    value={a.payments
                      .slice(0, 3)
                      .map((p) => `${fDay(p.created_at)} · ${fDh(p.amount)} · ${p.method === 'cash' ? 'cash' : 'transfer'}${p.reference ? ` · ${p.reference}` : ''}`)
                      .join('  |  ')}
                  />
                )}
                {a.rejection_reason && a.admin_status !== 'approved' && <Row label="Reason given" value={a.rejection_reason} />}

                <Box sx={{ flexGrow: 1 }} />
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
                  {a.admin_status !== 'approved' && (
                    <Button
                      size="small"
                      variant="contained"
                      color="success"
                      disabled={isBusy}
                      onClick={() => run(store, () => approveStore(store.id), `${name(store)} is approved. The company was emailed.`)}
                    >
                      {a.admin_status === 'suspended' ? 'Reinstate' : 'Approve'}
                    </Button>
                  )}
                  {a.admin_status === 'pending_review' && (
                    <Button size="small" variant="outlined" color="error" disabled={isBusy} onClick={() => { setReason(''); setReasonFor({ store, action: 'reject' }); }}>
                      Reject
                    </Button>
                  )}
                  {['approved', 'suspended'].includes(a.admin_status) && paying && (
                    <Button size="small" variant="contained" disabled={isBusy} onClick={() => { setPayment(emptyPayment(price)); setPayFor(store); }}>
                      Record payment
                    </Button>
                  )}
                  {a.admin_status === 'approved' && paying && (
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={isBusy}
                      onClick={() => run(store, () => remindStore(store.id), `Reminder sent to ${name(store)}.`)}
                    >
                      Send reminder
                    </Button>
                  )}
                  {a.admin_status === 'approved' && paying && (
                    <Button size="small" variant="outlined" color="error" disabled={isBusy} onClick={() => { setReason(''); setReasonFor({ store, action: 'suspend' }); }}>
                      Suspend
                    </Button>
                  )}
                  {a.url && a.admin_status === 'approved' && (
                    <Button size="small" color="inherit" href={`https://rents.ma/fr/store/${a.url}`} target="_blank" rel="noopener noreferrer">
                      View store page
                    </Button>
                  )}
                </Stack>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <ConfirmDialog
        open={Boolean(reasonFor)}
        onClose={() => setReasonFor(null)}
        title={reasonFor ? `${reasonFor.action === 'suspend' ? 'Suspend' : 'Reject'} ${name(reasonFor.store)}?` : ''}
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {reasonFor?.action === 'suspend'
                ? 'Its listings disappear from rents.ma. Bookings already made are kept. The company receives this reason by email.'
                : 'Its listings stay hidden. The company receives this reason by email and can update its details to apply again.'}
            </Typography>
            <TextField autoFocus multiline minRows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. The patente number is missing." />
          </Stack>
        }
        action={
          <Button
            variant="contained"
            color="error"
            disabled={!reasonFor || busy === reasonFor?.store.id || reason.trim().length < 5}
            onClick={async () => {
              const { store, action } = reasonFor;
              const ok = await run(
                store,
                () => (action === 'suspend' ? suspendStore(store.id, reason.trim()) : rejectStore(store.id, reason.trim())),
                `${name(store)} ${action === 'suspend' ? 'is suspended' : 'was rejected'}. The company was emailed.`
              );
              if (ok) setReasonFor(null);
            }}
          >
            {reasonFor?.action === 'suspend' ? 'Suspend' : 'Reject'}
          </Button>
        }
      />

      <ConfirmDialog
        open={Boolean(payFor)}
        onClose={() => setPayFor(null)}
        title={payFor ? `Record a payment for ${name(payFor)}` : ''}
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              The paid month is extended from its current end date (or from today if it has ended). The company receives a receipt by email.
            </Typography>
            <TextField label="Amount (DH)" type="number" helperText={`Monthly price: ${price} DH (Settings)`} value={payment.amount} onChange={(e) => setPayment({ ...payment, amount: e.target.value })} />
            <TextField label="Months" type="number" value={payment.months} onChange={(e) => {
                const months = e.target.value;
                // Follow the months while the amount is still the automatic one
                const auto = String(price * (Number(payment.months) || 1));
                setPayment({ ...payment, months, amount: payment.amount === auto && Number(months) >= 1 ? String(price * Number(months)) : payment.amount });
              }} inputProps={{ min: 1, max: 12 }} />
            <TextField select label="Method" value={payment.method} onChange={(e) => setPayment({ ...payment, method: e.target.value })}>
              <MenuItem value="bank_transfer">Bank transfer</MenuItem>
              <MenuItem value="cash">Cash</MenuItem>
            </TextField>
            <TextField label="Reference (optional)" value={payment.reference} onChange={(e) => setPayment({ ...payment, reference: e.target.value })} placeholder="e.g. transfer number" />
          </Stack>
        }
        action={
          <Button
            variant="contained"
            color="success"
            disabled={!payFor || busy === payFor?.id || !(Number(payment.amount) > 0) || !(Number(payment.months) >= 1 && Number(payment.months) <= 12)}
            onClick={async () => {
              const store = payFor;
              const ok = await run(
                store,
                () =>
                  recordStorePayment(store.id, {
                    amount: Number(payment.amount),
                    months: Number(payment.months),
                    method: payment.method,
                    reference: payment.reference.trim() || null,
                  }),
                `Payment recorded for ${name(store)}. The company was emailed.`
              );
              if (ok) setPayFor(null);
            }}
          >
            Record payment
          </Button>
        }
      />
    </DashboardContent>
  );
}
