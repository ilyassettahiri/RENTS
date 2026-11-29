'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useReceipts, openReceipt, rejectReceipt, confirmReceipt, fetchReceiptUrl } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { fDh, fDay } from './status';
import { FilePreview } from './file-preview';

// Payments declared by companies, waiting for rents.ma (admin/payment-receipts). Check the money
// arrived, then Confirm (records the payment, extends the month, emails the receipt) or Refuse
// with a reason (the company is emailed). The receipt opens in a preview window next to the amounts.

export function ReceiptsToConfirm() {
  const { receipts, loading } = useReceipts('pending');
  const [confirmFor, setConfirmFor] = useState(null);
  const [amount, setAmount] = useState('');
  const [months, setMonths] = useState('');
  const [refuseFor, setRefuseFor] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [previewId, setPreviewId] = useState(null); // receipt shown in the preview window

  if (loading || receipts.length === 0) return null;

  const run = async (fn, done) => {
    setBusy(true);
    try {
      await fn();
      toast.success(done);
      setConfirmFor(null);
      setRefuseFor(null);
      setReason('');
    } catch (e) {
      const first = e?.errors && Object.values(e.errors)[0]?.[0];
      toast.error(first || e?.message || 'The action failed.');
    } finally {
      setBusy(false);
    }
  };

  const newTab = async (r) => {
    try {
      await openReceipt(r.id);
    } catch (e) {
      toast.error('Could not open the receipt.');
    }
  };

  const startConfirm = (r) => { setAmount(String(r.amount)); setMonths(String(r.months)); setConfirmFor(r); };
  const startRefuse = (r) => { setReason(''); setRefuseFor(r); };

  // Closes by itself once the receipt is confirmed or refused (it leaves the pending list).
  const shown = receipts.find((r) => r.id === previewId) || null;

  return (
    <Card sx={{ mb: 3, border: (t) => `1px solid ${t.vars.palette.warning.main}` }}>
      <CardHeader title={`Payments to confirm (${receipts.length})`} subheader="Declared by the companies. Check the money arrived on the account, then confirm." />
      <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />} sx={{ px: 3, pb: 2 }}>
        {receipts.map((r) => {
          const differs = Math.round(r.amount) !== Math.round(r.expected_amount);
          return (
            <Stack key={r.id} direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }} sx={{ py: 1.5 }}>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="subtitle2">
                  {r.store ? <Link component={RouterLink} href={paths.dashboard.company(r.store.id)} color="inherit">{r.store.name}</Link> : 'Company'} · {fDh(r.amount)} for {r.months} month{r.months > 1 ? 's' : ''}
                  {differs && <Label color="warning" sx={{ ml: 1 }}>Expected {fDh(r.expected_amount)}</Label>}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {r.method === 'cash' ? 'Cash' : 'Bank transfer'}{r.reference ? ` · ref. ${r.reference}` : ''}{r.paid_on ? ` · paid ${fDay(r.paid_on)}` : ''} · declared {fDay(r.created_at)}
                  {r.store?.subscription_ends_at ? ` · currently paid until ${fDay(r.store.subscription_ends_at)}` : ''}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1}>
                {r.has_file && <Button size="small" variant="outlined" color="inherit" onClick={() => setPreviewId(r.id)}>View receipt</Button>}
                <Button size="small" variant="contained" color="success" onClick={() => startConfirm(r)}>Confirm</Button>
                <Button size="small" color="error" onClick={() => startRefuse(r)}>Refuse</Button>
              </Stack>
            </Stack>
          );
        })}
      </Stack>

      <Dialog fullWidth maxWidth="md" open={Boolean(shown) && !confirmFor && !refuseFor} onClose={() => setPreviewId(null)}>
        {shown && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              {shown.store?.name || 'Company'} · {fDh(shown.amount)} for {shown.months} month{shown.months > 1 ? 's' : ''}
              {Math.round(shown.amount) !== Math.round(shown.expected_amount) && <Label color="warning" sx={{ ml: 1 }}>Expected {fDh(shown.expected_amount)}</Label>}
              <Typography variant="caption" component="div" sx={{ color: 'text.secondary' }}>
                {shown.method === 'cash' ? 'Cash' : 'Bank transfer'}{shown.reference ? ` · ref. ${shown.reference}` : ''}{shown.paid_on ? ` · paid ${fDay(shown.paid_on)}` : ''} · declared {fDay(shown.created_at)}
              </Typography>
            </DialogTitle>
            <DialogContent sx={{ pb: 1 }}>
              <FilePreview id={shown.id} load={fetchReceiptUrl} />
            </DialogContent>
            <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
              <Button color="inherit" onClick={() => newTab(shown)}>New tab</Button>
              <Box sx={{ flexGrow: 1 }} />
              <Button color="error" onClick={() => startRefuse(shown)}>Refuse</Button>
              <Button variant="contained" color="success" onClick={() => startConfirm(shown)}>Confirm</Button>
              <Button variant="outlined" color="inherit" onClick={() => setPreviewId(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmFor)}
        onClose={() => !busy && setConfirmFor(null)}
        title={confirmFor ? `Confirm the payment of ${confirmFor.store?.name || 'this company'}?` : ''}
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>The paid month is extended from its current end, and the company receives its receipt by email. Correct the amount or months if they differ from what arrived.</Typography>
            <TextField label="Amount received (DH)" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <TextField label="Months" type="number" value={months} onChange={(e) => setMonths(e.target.value)} inputProps={{ min: 1, max: 12 }} />
          </Stack>
        }
        action={
          <Button variant="contained" color="success" disabled={busy || !(Number(amount) > 0) || !(Number(months) >= 1 && Number(months) <= 12)}
            onClick={() => run(() => confirmReceipt(confirmFor.id, { amount: Number(amount), months: Number(months) }), 'Payment confirmed. The company was emailed its receipt.')}
          >
            Confirm payment
          </Button>
        }
      />

      <ConfirmDialog
        open={Boolean(refuseFor)}
        onClose={() => !busy && setRefuseFor(null)}
        title="Refuse this payment?"
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>Nothing is recorded. The company receives this reason by email and can send a new receipt.</Typography>
            <TextField autoFocus multiline minRows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. The transfer has not arrived on our account yet." />
          </Stack>
        }
        action={
          <Button variant="contained" color="error" disabled={busy || reason.trim().length < 5} onClick={() => run(() => rejectReceipt(refuseFor.id, reason.trim()), 'Receipt refused. The company was emailed.')}>
            Refuse
          </Button>
        }
      />
    </Card>
  );
}
