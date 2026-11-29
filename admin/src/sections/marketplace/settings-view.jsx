'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';
import CircularProgress from '@mui/material/CircularProgress';

import { DashboardContent } from 'src/layouts/dashboard';
import { saveSettings, useAdminSettings } from 'src/actions/marketplace';

import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { fDay } from './status';

// rents.ma settings (GET/PUT admin/settings): the subscription terms used in the emails, the store
// app, at approval, for which listings are online, and on the partner page (rents.ma/fr/partners).

const LIMITS = { price: [1, 100000], trial_days: [0, 90], grace_days: [0, 30] };

function toForm(s) {
  return {
    price: String(s.price),
    trial_days: String(s.trial_days),
    grace_days: String(s.grace_days),
    fr: s.payment_instructions.fr || '',
    en: s.payment_instructions.en || '',
    daily_summary: s.daily_summary !== false,
    verification_reminders: s.verification_reminders !== false,
    eur: String(s.rates?.EUR ?? 0.092),
    gbp: String(s.rates?.GBP ?? 0.079),
    usd: String(s.rates?.USD ?? 0.1),
  };
}

function inRange(key, value) {
  const n = Number(value);
  return value !== '' && Number.isInteger(n) && n >= LIMITS[key][0] && n <= LIMITS[key][1];
}

export function SettingsView() {
  const { settings, lastChange, settingsLoading, settingsError } = useAdminSettings();
  const [form, setForm] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) setForm(toForm(settings));
  }, [settings]);

  if (settingsError) {
    return (
      <DashboardContent>
        <Typography color="error">Could not load the settings.</Typography>
      </DashboardContent>
    );
  }
  if (settingsLoading || !form) {
    return (
      <DashboardContent>
        <CircularProgress />
      </DashboardContent>
    );
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const valid =
    inRange('price', form.price) &&
    inRange('trial_days', form.trial_days) &&
    inRange('grace_days', form.grace_days) &&
    form.fr.trim() &&
    form.en.trim() &&
    form.fr.length <= 2000 &&
    form.en.length <= 2000 &&
    ['eur', 'gbp', 'usd'].every((k) => Number(form[k]) >= 0.01 && Number(form[k]) <= 1);
  const changed = JSON.stringify(form) !== JSON.stringify(toForm(settings));
  const graceChanged = Number(form.grace_days) !== settings.grace_days;

  const save = async () => {
    setSaving(true);
    try {
      await saveSettings({
        price: Number(form.price),
        trial_days: Number(form.trial_days),
        grace_days: Number(form.grace_days),
        payment_instructions: { fr: form.fr, en: form.en },
        daily_summary: form.daily_summary,
        verification_reminders: form.verification_reminders,
        rates: { EUR: Number(form.eur), GBP: Number(form.gbp), USD: Number(form.usd) },
      });
      toast.success('Settings saved');
      setConfirm(false);
    } catch (e) {
      toast.error(e?.message || 'Could not save the settings');
    } finally {
      setSaving(false);
    }
  };

  const number = (key, label, unit, help) => (
    <TextField
      label={label}
      type="number"
      value={form[key]}
      onChange={set(key)}
      error={!inRange(key, form[key])}
      helperText={inRange(key, form[key]) ? help : `Between ${LIMITS[key][0]} and ${LIMITS[key][1]}`}
      inputProps={{ min: LIMITS[key][0], max: LIMITS[key][1], step: 1 }}
      InputProps={{ endAdornment: <InputAdornment position="end">{unit}</InputAdornment> }}
      sx={{ maxWidth: { md: 420 } }}
    />
  );

  return (
    <DashboardContent maxWidth="lg">
      <Typography variant="h4" sx={{ mb: 1 }}>
        Settings
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        {lastChange ? `Last changed on ${fDay(lastChange.at)}${lastChange.by ? ` by ${lastChange.by}` : ''}.` : 'Not changed yet: the values below come from config/subscription.php.'}
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardHeader title="Company subscription" subheader="Used in the emails, the store app, the partner page and for which listings are online." />
        <Stack spacing={3} sx={{ p: 3 }}>
          {number('price', 'Monthly price', 'DH', 'Used from now on in the emails, the store app and the partner page. Past payments do not change.')}
          {number('trial_days', 'Free month', 'days', 'Only for companies approved after the change.')}
          {number('grace_days', 'Grace days', 'days', 'Days the listings stay online after the paid month ends. Applies to every company at once.')}
        </Stack>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardHeader title="How to pay" subheader="Plain text shown to companies in the emails and in the store app (bank details, who to contact...)." />
        <Stack spacing={3} sx={{ p: 3 }}>
          <TextField label="French" multiline minRows={4} value={form.fr} onChange={set('fr')} error={!form.fr.trim() || form.fr.length > 2000} helperText={`${form.fr.length} / 2000`} />
          <TextField label="English" multiline minRows={4} value={form.en} onChange={set('en')} error={!form.en.trim() || form.en.length > 2000} helperText={`${form.en.length} / 2000`} />
        </Stack>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardHeader title="Guide prices for travellers" subheader="Prices are paid in MAD at pickup. rents.ma also shows an approximate amount in the traveller's currency (they choose €, £ or $). Enter what 1 MAD is worth." />
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ p: 3 }}>
          {[['eur', 'Euro (€)'], ['gbp', 'Pound (£)'], ['usd', 'Dollar ($)']].map(([k, label]) => (
            <TextField
              key={k}
              label={`1 MAD in ${label}`}
              type="number"
              value={form[k]}
              onChange={set(k)}
              error={!(Number(form[k]) >= 0.01 && Number(form[k]) <= 1)}
              helperText={Number(form[k]) > 0 ? `100 MAD ≈ ${(Number(form[k]) * 100).toFixed(2)}` : 'e.g. 0.092'}
              inputProps={{ step: 0.001, min: 0.01, max: 1 }}
            />
          ))}
        </Stack>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardHeader title="Notifications" />
        <Box sx={{ p: 3, pt: 2 }}>
          <FormControlLabel
            control={<Switch checked={form.daily_summary} onChange={(e) => setForm({ ...form, daily_summary: e.target.checked })} />}
            label="Daily summary email"
          />
          <Typography variant="caption" component="div" sx={{ color: 'text.secondary' }}>
            Every morning at 08:30, to the rents.ma team: companies waiting for review, unpaid subscriptions, bad reviews, yesterday&apos;s bookings and sign-ups, and suspicious sign-ins. Not sent on a quiet day.
          </Typography>
          <FormControlLabel
            sx={{ mt: 2 }}
            control={<Switch checked={form.verification_reminders} onChange={(e) => setForm({ ...form, verification_reminders: e.target.checked })} />}
            label="Verification reminders to companies"
          />
          <Typography variant="caption" component="div" sx={{ color: 'text.secondary' }}>
            Companies that haven&apos;t finished their verification get a reminder 2, 5 and 10 days after their last change (3 at most), listing what is missing. Not sent to companies waiting for your review.
          </Typography>
        </Box>
      </Card>

      <Stack direction="row" spacing={2} justifyContent="flex-end">
        <Button color="inherit" variant="outlined" disabled={!changed || saving} onClick={() => setForm(toForm(settings))}>
          Undo changes
        </Button>
        <Button variant="contained" disabled={!changed || !valid || saving} onClick={() => setConfirm(true)}>
          Save
        </Button>
      </Stack>

      <ConfirmDialog
        open={confirm}
        onClose={() => !saving && setConfirm(false)}
        title="Save the settings?"
        content={
          <Stack spacing={2}>
            <Typography variant="body2">The new values are used everywhere straight away.</Typography>
            {graceChanged && (
              <Alert severity="warning">
                Grace days go from {settings.grace_days} to {form.grace_days}. Companies whose month has ended may have their listings
                {Number(form.grace_days) < settings.grace_days ? ' hidden' : ' back online'} right away.
              </Alert>
            )}
          </Stack>
        }
        action={
          <Button variant="contained" disabled={saving} onClick={save}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        }
      />
    </DashboardContent>
  );
}
