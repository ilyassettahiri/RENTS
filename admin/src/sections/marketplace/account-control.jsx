'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';

import { suspendUser, reactivateUser } from 'src/actions/marketplace';

import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

// Suspend or reactivate a customer or seller account (POST admin/users/{id}/suspend|reactivate).
// Suspending signs the account out everywhere and blocks sign-in; a seller's approved store is
// suspended with it (and reinstated on reactivation).

export function AccountControl({ user, isSeller = false, onDone }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(false);
  const name = user.name || user.email || 'this account';

  const run = async () => {
    setBusy(true);
    try {
      if (user.blocked) {
        const res = await reactivateUser(user.id, { notify });
        toast.success(`${name} is active again${res?.data?.attributes?.store_reinstated ? '. Their store is back online.' : '.'}`);
      } else {
        const res = await suspendUser(user.id, { reason: reason.trim(), notify });
        toast.success(`${name} is suspended${res?.data?.attributes?.store_suspended ? ', with their store.' : '.'}`);
      }
      setOpen(false);
      setReason('');
      onDone?.();
    } catch (e) {
      const first = e?.errors && Object.values(e.errors)[0]?.[0];
      toast.error(first || e?.message || 'The action failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button size="small" variant="outlined" color={user.blocked ? 'success' : 'error'} onClick={() => setOpen(true)}>
        {user.blocked ? 'Reactivate account' : 'Suspend account'}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        title={user.blocked ? `Reactivate ${name}?` : `Suspend ${name}?`}
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {user.blocked
                ? `They can sign in again.${isSeller ? ' A store suspended with the account comes back online.' : ''}`
                : `They are signed out on every device and can't sign in.${isSeller ? ' Their store and its listings leave rents.ma.' : ''} Bookings already made are kept.`}
            </Typography>
            {!user.blocked && (
              <TextField autoFocus multiline minRows={3} label="Reason (kept with the store, and sent if you notify)" value={reason} onChange={(e) => setReason(e.target.value)} inputProps={{ maxLength: 1000 }} />
            )}
            <FormControlLabel control={<Checkbox checked={notify} onChange={(e) => setNotify(e.target.checked)} />} label="Email them about it" />
          </Stack>
        }
        action={
          <Button variant="contained" color={user.blocked ? 'success' : 'error'} disabled={busy || (!user.blocked && reason.trim().length < 5)} onClick={run}>
            {busy ? 'Saving…' : user.blocked ? 'Reactivate' : 'Suspend'}
          </Button>
        }
      />
    </>
  );
}

AccountControl.propTypes = {
  user: PropTypes.shape({ id: PropTypes.string, name: PropTypes.string, email: PropTypes.string, blocked: PropTypes.bool }).isRequired,
  isSeller: PropTypes.bool,
  onDone: PropTypes.func,
};
