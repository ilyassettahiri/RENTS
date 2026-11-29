'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import {
  rejectStore,
  remindStore,
  approveStore,
  suspendStore,
  useAdminSettings,
  recordStorePayment,
} from 'src/actions/marketplace';

import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

// Decisions on one company (store): approve / reinstate, reject, suspend, record a payment, send a
// reminder. Every decision emails the company (Laravel StoreReviewMail / SubscriptionMail).
// Used on the Companies list and on a company's own page.

// Amount pre-filled with the monthly price (Settings) × months; it can still be changed
const emptyPayment = (price) => ({ amount: String(price), months: '1', method: 'bank_transfer', reference: '' });

function errorText(e, fallback) {
  const first = e?.errors && Object.values(e.errors)[0]?.[0];
  return first || e?.message || fallback;
}

export function CompanyActions({ store, showStoreLink = true }) {
  const a = store.attributes;
  const paying = a.subscription_status !== 'free';
  const name = a.name || 'This store';

  const { settings } = useAdminSettings();
  const price = settings?.price || 200;
  const [busy, setBusy] = useState(false);
  const [reasonFor, setReasonFor] = useState(null); // 'reject' | 'suspend'
  const [reason, setReason] = useState('');
  const [payOpen, setPayOpen] = useState(false);
  const [payment, setPayment] = useState(emptyPayment(price));

  const run = async (fn, done) => {
    setBusy(true);
    try {
      await fn();
      toast.success(done);
      return true;
    } catch (e) {
      toast.error(errorText(e, 'The action failed.'));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {a.admin_status !== 'approved' && (
          <Button
            size="small"
            variant="contained"
            color="success"
            // Verified businesses only: a new store needs its documents approved first
            disabled={busy || (!a.approved_at && a.verification && !a.verification.exempt && !a.verification.verified)}
            title={!a.approved_at && a.verification && !a.verification.exempt && !a.verification.verified ? 'Approve the company documents first' : undefined}
            onClick={() => run(() => approveStore(store.id), `${name} is approved. The company was emailed.`)}
          >
            {a.admin_status === 'suspended' ? 'Reinstate' : 'Approve'}
          </Button>
        )}
        {a.admin_status === 'pending_review' && (
          <Button size="small" variant="outlined" color="error" disabled={busy} onClick={() => { setReason(''); setReasonFor('reject'); }}>
            Reject
          </Button>
        )}
        {['approved', 'suspended'].includes(a.admin_status) && paying && (
          <Button size="small" variant="contained" disabled={busy} onClick={() => { setPayment(emptyPayment(price)); setPayOpen(true); }}>
            Record payment
          </Button>
        )}
        {a.admin_status === 'approved' && paying && (
          <Button size="small" variant="outlined" disabled={busy} onClick={() => run(() => remindStore(store.id), `Reminder sent to ${name}.`)}>
            Send reminder
          </Button>
        )}
        {a.admin_status === 'approved' && paying && (
          <Button size="small" variant="outlined" color="error" disabled={busy} onClick={() => { setReason(''); setReasonFor('suspend'); }}>
            Suspend
          </Button>
        )}
        {showStoreLink && a.url && a.admin_status === 'approved' && (
          <Button size="small" color="inherit" href={`https://rents.ma/fr/store/${a.url}`} target="_blank" rel="noopener noreferrer">
            View store page
          </Button>
        )}
      </Stack>

      <ConfirmDialog
        open={Boolean(reasonFor)}
        onClose={() => setReasonFor(null)}
        title={`${reasonFor === 'suspend' ? 'Suspend' : 'Reject'} ${name}?`}
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {reasonFor === 'suspend'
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
            disabled={busy || reason.trim().length < 5}
            onClick={async () => {
              const action = reasonFor;
              const ok = await run(
                () => (action === 'suspend' ? suspendStore(store.id, reason.trim()) : rejectStore(store.id, reason.trim())),
                `${name} ${action === 'suspend' ? 'is suspended' : 'was rejected'}. The company was emailed.`
              );
              if (ok) setReasonFor(null);
            }}
          >
            {reasonFor === 'suspend' ? 'Suspend' : 'Reject'}
          </Button>
        }
      />

      <ConfirmDialog
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title={`Record a payment for ${name}`}
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              The paid month is extended from its current end date (or from today if it has ended). The company receives a receipt by email.
            </Typography>
            <TextField
              label="Amount (DH)"
              type="number"
              helperText={`Monthly price: ${price} DH (Settings)`}
              value={payment.amount}
              onChange={(e) => setPayment({ ...payment, amount: e.target.value })}
            />
            <TextField
              label="Months"
              type="number"
              value={payment.months}
              onChange={(e) => {
                const months = e.target.value;
                // Follow the months while the amount is still the automatic one
                const auto = String(price * (Number(payment.months) || 1));
                setPayment({ ...payment, months, amount: payment.amount === auto && Number(months) >= 1 ? String(price * Number(months)) : payment.amount });
              }}
              inputProps={{ min: 1, max: 12 }}
            />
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
            disabled={busy || !(Number(payment.amount) > 0) || !(Number(payment.months) >= 1 && Number(payment.months) <= 12)}
            onClick={async () => {
              const ok = await run(
                () =>
                  recordStorePayment(store.id, {
                    amount: Number(payment.amount),
                    months: Number(payment.months),
                    method: payment.method,
                    reference: payment.reference.trim() || null,
                  }),
                `Payment recorded for ${name}. The company was emailed.`
              );
              if (ok) setPayOpen(false);
            }}
          >
            Record payment
          </Button>
        }
      />
    </>
  );
}

CompanyActions.propTypes = { store: PropTypes.shape({ id: PropTypes.string, attributes: PropTypes.shape({}) }).isRequired, showStoreLink: PropTypes.bool };
