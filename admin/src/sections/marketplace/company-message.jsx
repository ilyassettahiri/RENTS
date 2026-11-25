'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { messageStore } from 'src/actions/marketplace';

import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

// "Email this company": a plain-text message from the rents.ma team (POST admin/stores/{id}/message),
// sent to the store email (or the owner's). The company can reply to it.

export function CompanyMessage({ store }) {
  const a = store.attributes;
  const to = a.email || a.owner?.email;
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [lang, setLang] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    setSending(true);
    try {
      await messageStore(store.id, { subject: subject.trim(), message: message.trim(), ...(lang ? { lang } : {}) });
      toast.success(`Email sent to ${to}`);
      setOpen(false);
      setSubject('');
      setMessage('');
    } catch (e) {
      const first = e?.errors && Object.values(e.errors)[0]?.[0];
      toast.error(first || e?.message || 'Could not send the email');
    } finally {
      setSending(false);
    }
  };

  if (!to) return null;

  return (
    <>
      <Button size="small" variant="outlined" color="inherit" onClick={() => setOpen(true)}>
        Email this company
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => !sending && setOpen(false)}
        title={`Email ${a.name || 'this company'}`}
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              To {to}. Plain text, sent in the rents.ma email style. The company can reply to it.
            </Typography>
            <TextField autoFocus label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} inputProps={{ maxLength: 150 }} />
            <TextField
              label="Message"
              multiline
              minRows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              inputProps={{ maxLength: 5000 }}
              helperText={`${message.length} / 5000`}
            />
            <TextField select label="Email language (signature and footer)" value={lang} onChange={(e) => setLang(e.target.value)} SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }}>
              <MenuItem value="">The owner&apos;s language</MenuItem>
              <MenuItem value="fr">French</MenuItem>
              <MenuItem value="en">English</MenuItem>
            </TextField>
          </Stack>
        }
        action={
          <Button variant="contained" disabled={sending || !subject.trim() || !message.trim()} onClick={send}>
            {sending ? 'Sending…' : 'Send'}
          </Button>
        }
      />
    </>
  );
}

CompanyMessage.propTypes = {
  store: PropTypes.shape({ id: PropTypes.string, attributes: PropTypes.shape({}) }).isRequired,
};
