'use client';

import PropTypes from 'prop-types';
import { useState, useContext } from 'react';

import Box from '@mui/material/Box';
import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import FormControlLabel from '@mui/material/FormControlLabel';

import httpService from 'src/services/http.service';
import { useTranslate } from 'src/locales/use-locales';
import { AuthContext } from 'src/context/AuthContextProvider';

import Iconify from 'src/components/iconify';

// "Report a problem" (POST reports): a traveller tells the RENTS.ma team about a company or a
// listing. Guests give their email; signed-in travellers are known. The team is emailed and
// handles it in admin.rents.ma > Reports. The company is not told automatically.

const REASONS = ['not_as_described', 'no_show', 'different_price', 'safety', 'scam', 'other'];

export function ReportDialog({ open, onClose, target, source, title }) {
  const { t, currentLang } = useTranslate();
  const { isAuthenticated } = useContext(AuthContext);
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [website, setWebsite] = useState(''); // hidden field, only bots fill it
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const close = () => {
    if (sending) return;
    onClose();
    // Start fresh next time (after the closing animation)
    setTimeout(() => { setSent(false); setReason(''); setMessage(''); setError(''); }, 300);
  };

  const emailOk = isAuthenticated || /^\S+@\S+\.\S+$/.test(email.trim());
  const canSend = reason && message.trim().length >= 10 && emailOk && !sending;

  const send = async () => {
    setSending(true);
    setError('');
    try {
      await httpService.post('reports', {
        ...target,
        reason,
        message: message.trim(),
        source,
        lang: currentLang?.value === 'fr' ? 'fr' : 'en',
        ...(isAuthenticated ? {} : { email: email.trim(), name: name.trim() || undefined }),
        website,
      });
      setSent(true);
    } catch (e) {
      const status = e?.httpStatus;
      setError(status === 429 ? t('reportTooMany') : t('reportFailed'));
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="sm">
      {sent ? (
        <>
          <DialogContent sx={{ pt: 4, textAlign: 'center' }}>
            <Iconify icon="solar:check-circle-bold-duotone" width={56} sx={{ color: 'success.main', mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>{t('reportThanksTitle')}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('reportThanksText')}</Typography>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
            <Button variant="contained" onClick={close}>{t('reportClose')}</Button>
          </DialogActions>
        </>
      ) : (
        <>
          <DialogTitle sx={{ pb: 1 }}>
            {t('reportTitle')}
            {title && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{title}</Typography>}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>{t('reportWhat')}</Typography>
                <RadioGroup value={reason} onChange={(e) => setReason(e.target.value)}>
                  {REASONS.map((r) => (
                    <FormControlLabel key={r} value={r} control={<Radio size="small" />} label={t(`reportReason_${r}`)} />
                  ))}
                </RadioGroup>
              </Box>
              <TextField
                multiline
                minRows={4}
                label={t('reportMessage')}
                placeholder={t('reportMessageHint')}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                inputProps={{ maxLength: 2000 }}
                helperText={message.trim().length > 0 && message.trim().length < 10 ? t('reportMessageShort') : ' '}
              />
              {!isAuthenticated && (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField fullWidth type="email" label={t('reportEmail')} value={email} onChange={(e) => setEmail(e.target.value)} inputProps={{ maxLength: 191 }} />
                  <TextField fullWidth label={t('reportName')} value={name} onChange={(e) => setName(e.target.value)} inputProps={{ maxLength: 120 }} />
                </Stack>
              )}
              {/* Hidden from people; bots fill it and the report is dropped */}
              <Box component="input" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={website} onChange={(e) => setWebsite(e.target.value)}
                sx={{ position: 'absolute', left: '-10000px', width: 1, height: 1, opacity: 0 }} />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>{t('reportPrivacy')}</Typography>
              {error && <Typography variant="body2" color="error">{error}</Typography>}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button color="inherit" onClick={close}>{t('reportCancel')}</Button>
            <Button variant="contained" color="error" disabled={!canSend} onClick={send}>
              {sending ? t('reportSending') : t('reportSend')}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

ReportDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  // One of: { listing_id }, { store_id }, { company_user_id }, plus reservation_id on a booking page
  target: PropTypes.shape({
    listing_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    store_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    company_user_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    // optional, from the traveller's booking page
    reservation_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  source: PropTypes.oneOf(['listing', 'store', 'chat']),
  title: PropTypes.string,
};

// A discreet "Report this listing / company" link that opens the form.
export function ReportLink({ target, source, title, label, sx }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        size="small"
        color="inherit"
        onClick={() => setOpen(true)}
        startIcon={<Iconify icon="solar:flag-bold-duotone" width={16} />}
        sx={{ color: 'text.secondary', fontWeight: 500, ...sx }}
      >
        {label}
      </Button>
      <ReportDialog open={open} onClose={() => setOpen(false)} target={target} source={source} title={title} />
    </>
  );
}

ReportLink.propTypes = {
  target: ReportDialog.propTypes.target,
  source: PropTypes.oneOf(['listing', 'store', 'chat']),
  title: PropTypes.string,
  label: PropTypes.string.isRequired,
  sx: PropTypes.object,
};
