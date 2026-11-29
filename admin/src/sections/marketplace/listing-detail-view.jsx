'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import TextField from '@mui/material/TextField';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { DashboardContent } from 'src/layouts/dashboard';
import { moderateListing, useAdminListing } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { fDh, fDay } from './status';
import { ActivityList } from './activity-list';

// One listing in full (GET admin/listings/{id}), even suspended, paused or deleted: photos, text,
// prices, contact, questions, policies, company, bookings, reviews and its activity. Suspend or
// put back online from here.

const LARGE = 'https://cdn.rents.ma/storage/listinglarge/';
const SMALL = 'https://cdn.rents.ma/storage/listingsmall/';
const img = (base, path) => (!path ? null : /^https?:\/\//.test(path) ? path : `${base}${String(path).replace(/^\//, '')}`);

function Row({ label, children }) {
  return (
    <Stack direction="row" spacing={1} sx={{ py: 0.5 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 130 }}>{label}</Typography>
      <Typography component="div" variant="body2" sx={{ wordBreak: 'break-word' }}>{children || '—'}</Typography>
    </Stack>
  );
}

Row.propTypes = { label: PropTypes.string, children: PropTypes.node };

export function ListingDetailView({ id }) {
  const { listing: l, loading, error } = useAdminListing(id);
  const [dialog, setDialog] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [big, setBig] = useState(0);

  if (loading) {
    return (
      <DashboardContent>
        <CircularProgress />
      </DashboardContent>
    );
  }
  if (error || !l) {
    return (
      <DashboardContent>
        <Typography color={error ? 'error' : 'text.secondary'} sx={{ mb: 2 }}>{error ? 'Could not load the listing.' : 'This listing does not exist.'}</Typography>
        <Button component={RouterLink} href={paths.dashboard.listings} variant="outlined">Back to listings</Button>
      </DashboardContent>
    );
  }

  const photos = l.photos.length ? l.photos.map((p) => img(LARGE, p.picture)) : [img(SMALL, l.picture)].filter(Boolean);
  const publicUrl = l.url && l.city && l.category ? `https://rents.ma/fr/${l.city}/${l.category}/${l.url}` : null;

  const act = async (action) => {
    setBusy(true);
    try {
      await moderateListing(l.id, action, action === 'suspend' ? reason.trim() : undefined);
      toast.success(action === 'suspend' ? 'Listing suspended. The company was emailed.' : 'Listing is back online. The company was emailed.');
      setDialog(false);
      setReason('');
    } catch (e) {
      const first = e?.errors && Object.values(e.errors)[0]?.[0];
      toast.error(first || e?.message || 'The action failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardContent maxWidth="xl">
      <Button component={RouterLink} href={paths.dashboard.listings} size="small" color="inherit" sx={{ mb: 1, alignSelf: 'flex-start' }}>
        ← Listings
      </Button>

      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'flex-start' }} spacing={2} sx={{ mb: 3 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" sx={{ wordBreak: 'break-word' }}>{l.title || 'Untitled'}</Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap alignItems="center">
            {l.deleted_at ? <Label color="error">Deleted {fDay(l.deleted_at)}</Label> : l.suspended ? <Label color="error">Suspended by rents.ma</Label> : <Label color={l.online ? 'success' : 'default'}>{l.online ? 'Online' : 'Not online'}</Label>}
            <Label color="default">{l.status}</Label>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {l.category} · {l.city} · created {fDay(l.created_at)} · updated {fDay(l.updated_at)}
            </Typography>
          </Stack>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {!l.deleted_at && (l.suspended ? (
            <Button size="small" variant="contained" color="success" disabled={busy} onClick={() => act('restore')}>Put back online</Button>
          ) : (
            <Button size="small" variant="outlined" color="error" onClick={() => { setReason(''); setDialog(true); }}>Suspend listing</Button>
          ))}
          {publicUrl && l.online && (
            <Button size="small" color="inherit" href={publicUrl} target="_blank" rel="noopener noreferrer">View on rents.ma</Button>
          )}
        </Stack>
      </Stack>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid xs={12} md={7}>
          <Card sx={{ p: 2 }}>
            {photos.length ? (
              <>
                <Box component="img" src={photos[big]} alt={l.title} sx={{ width: 1, aspectRatio: '4/3', objectFit: 'cover', borderRadius: 1, bgcolor: 'background.neutral' }} />
                {photos.length > 1 && (
                  <Stack direction="row" spacing={1} sx={{ mt: 1, overflowX: 'auto' }}>
                    {photos.map((src, i) => (
                      <Box key={src + i} component="img" src={src} alt="" onClick={() => setBig(i)} sx={{ width: 72, height: 54, objectFit: 'cover', borderRadius: 0.75, cursor: 'pointer', flexShrink: 0, outline: i === big ? '2px solid' : 'none', outlineColor: 'primary.main' }} />
                    ))}
                  </Stack>
                )}
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>{photos.length} photo{photos.length === 1 ? '' : 's'}</Typography>
              </>
            ) : (
              <Typography sx={{ color: 'text.secondary', p: 2 }}>No photo.</Typography>
            )}
          </Card>
        </Grid>
        <Grid xs={12} md={5}>
          <Card sx={{ height: 1 }}>
            <CardHeader title="Details" />
            <Box sx={{ p: 3, pt: 2 }}>
              <Row label="Price">{`${fDh(l.price)} / ${l.per}`}</Row>
              {l.adults_price !== null && <Row label="Adults / children">{`${fDh(l.adults_price)} / ${fDh(l.children_price)}`}</Row>}
              <Row label="Contact phone">{l.phone}</Row>
              <Row label="Address">{[l.address, l.zip, l.city].filter(Boolean).join(', ')}</Row>
              <Row label="Available">{l.available_from || l.available_until ? `${l.available_from || '…'} → ${l.available_until || '…'}` : null}</Row>
              <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />
              <Row label="Company">{l.store ? <Link component={RouterLink} href={paths.dashboard.company(l.store.id)}>{l.store.name || 'Company'}</Link> : null}{l.store && !l.store.approved && <Label color="warning" sx={{ ml: 1 }}>Not approved</Label>}</Row>
              <Row label="Owner">{l.owner ? `${l.owner.name || ''} · ${l.owner.email || ''}` : null}{l.owner?.blocked && <Label color="error" sx={{ ml: 1 }}>Suspended</Label>}</Row>
              <Row label="Bookings">{`${l.bookings.total}${l.bookings.total ? ` (${Object.entries(l.bookings.by_status).map(([k, v]) => `${v} ${k}`).join(', ')})` : ''}`}</Row>
            </Box>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid xs={12} md={7}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 1.5 }}>Description</Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{(l.description || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim() || '—'}</Typography>
            {l.questions.length > 0 && (
              <>
                <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>Questions</Typography>
                {l.questions.map((x, i) => (
                  <Box key={i} sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle2">{x.q}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>{x.a}</Typography>
                  </Box>
                ))}
              </>
            )}
            {l.policies.length > 0 && (
              <>
                <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>Policies</Typography>
                {l.policies.map((p, i) => (
                  <Typography key={i} variant="body2" sx={{ mb: 0.5 }}>• {p}</Typography>
                ))}
              </>
            )}
          </Card>
        </Grid>
        <Grid xs={12} md={5}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 1.5 }}>Reviews ({l.reviews.length})</Typography>
            {l.reviews.length === 0 && <Typography variant="body2" sx={{ color: 'text.secondary' }}>No review yet.</Typography>}
            <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
              {l.reviews.map((r) => (
                <Box key={r.id} sx={{ py: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="subtitle2">{'★'.repeat(r.rating)}</Typography>
                    {r.status !== 'published' && <Label color="default">{r.status}</Label>}
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{r.author} · {fDay(r.created_at)}</Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>{r.text || '—'}</Typography>
                </Box>
              ))}
            </Stack>
            <Link component={RouterLink} href={paths.dashboard.reviews} variant="caption" sx={{ display: 'block', mt: 1.5 }}>Hide or show reviews on the Reviews page</Link>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 1.5 }}>Activity</Typography>
        <ActivityList store={l.store?.id} type="listing" subject={l.id} compact />
      </Card>

      <ConfirmDialog
        open={dialog}
        onClose={() => !busy && setDialog(false)}
        title={`Suspend "${l.title}"?`}
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              It disappears from rents.ma until you put it back, even if the company reactivates it. Bookings already made are kept. The company receives this reason by email.
            </Typography>
            <TextField autoFocus multiline minRows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. The photos are not of this vehicle." />
          </Stack>
        }
        action={
          <Button variant="contained" color="error" disabled={busy || reason.trim().length < 5} onClick={() => act('suspend')}>
            Suspend
          </Button>
        }
      />
    </DashboardContent>
  );
}

ListingDetailView.propTypes = { id: PropTypes.string };
