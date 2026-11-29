'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { paths } from 'src/routes/paths';
import { useSearchParams } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';
import { useAdminList, moderateListing } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { fDh } from './status';
import { ExportButton } from './export-button';

// Every listing on rents.ma (GET admin/listings). Suspend = off the site until restored, even if
// the company sets it active again; the company is emailed the reason.

const LISTING_IMAGE = 'https://cdn.rents.ma/storage/listingsmall/';
const STATUS_COLOR = { active: 'success', rented: 'info', inactive: 'default', draft: 'default', maintenance: 'warning', archived: 'default', pending: 'warning' };

export function ListingsView() {
  const [moderation, setModeration] = useState('');
  // ?q= from the header search (⌘K)
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState({ store: '', category: '', city: '', q: '' });
  const [page, setPage] = useState(1);
  const urlQ = searchParams.get('q') || '';
  useEffect(() => {
    // A new header search while this page is open
    setFilters((f) => ({ ...f, q: urlQ }));
    setPage(1);
  }, [urlQ]);
  const [suspendFor, setSuspendFor] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(null);
  const { rows, meta, loading, error } = useAdminList(endpoints.admin.listings, { ...filters, moderation, page });
  const set = (key) => (e) => {
    setFilters({ ...filters, [key]: e.target.value });
    setPage(1);
  };

  const act = async (listing, action, why) => {
    setBusy(listing.id);
    try {
      await moderateListing(listing.id, action, why);
      toast.success(action === 'suspend' ? 'Listing suspended. The company was emailed.' : 'Listing restored. The company was emailed.');
      setSuspendFor(null);
    } catch (e) {
      const first = e?.errors && Object.values(e.errors)[0]?.[0];
      toast.error(first || e?.message || 'The action failed.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <DashboardContent maxWidth="xl">
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 3 }}>
        <Typography variant="h4">Listings</Typography>
        <ExportButton
          path={endpoints.admin.listings}
          params={{ ...filters, moderation }}
          filename="rents-listings"
          columns={[
            { label: 'Listing', value: (l) => l.id },
            { label: 'Title', value: (l) => l.title },
            { label: 'Company', value: (l) => l.store.name },
            { label: 'Category', value: (l) => l.category },
            { label: 'City', value: (l) => l.city },
            { label: 'Price (DH)', value: (l) => l.price },
            { label: 'Per', value: (l) => l.per },
            { label: 'Status', value: (l) => l.status },
            { label: 'Suspended by rents.ma', value: (l) => (l.suspended ? 'yes' : 'no') },
            { label: 'Bookings', value: (l) => l.bookings },
            { label: 'Created', value: (l) => l.created_at },
            { label: 'Address', value: (l) => (l.url && l.city && l.category ? `https://rents.ma/fr/${l.city}/${l.category}/${l.url}` : '') },
          ]}
        />
      </Stack>

      <Card>
        <Tabs value={moderation} onChange={(e, v) => { setModeration(v); setPage(1); }} sx={{ px: 2.5 }}>
          <Tab value="" label="All" />
          <Tab value="ok" label="Not suspended" />
          <Tab value="suspended" label={`Suspended${meta.suspended_total ? ` (${meta.suspended_total})` : ''}`} />
        </Tabs>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ p: 2.5 }}>
          <TextField label="Search" placeholder="Title or address" value={filters.q} onChange={set('q')} sx={{ flexGrow: 1 }} />
          <TextField select label="Company" value={filters.store} onChange={set('store')} sx={{ minWidth: 200 }}>
            <MenuItem value="">All companies</MenuItem>
            {(meta.stores || []).map((s) => (
              <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
            ))}
          </TextField>
          <TextField select label="Category" value={filters.category} onChange={set('category')} sx={{ minWidth: 170 }}>
            <MenuItem value="">All categories</MenuItem>
            {(meta.categories || []).map((c) => (
              <MenuItem key={c} value={c}>{c}</MenuItem>
            ))}
          </TextField>
          <TextField select label="City" value={filters.city} onChange={set('city')} sx={{ minWidth: 150 }}>
            <MenuItem value="">All cities</MenuItem>
            {(meta.cities || []).map((c) => (
              <MenuItem key={c} value={c} sx={{ textTransform: 'capitalize' }}>{c}</MenuItem>
            ))}
          </TextField>
        </Stack>

        {error && <Typography sx={{ p: 3 }} color="error">Could not load the listings.</Typography>}

        <TableContainer>
          <Scrollbar>
            <Table size="small" sx={{ minWidth: 1000 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Listing</TableCell>
                  <TableCell>Company</TableCell>
                  <TableCell>Category · city</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Bookings</TableCell>
                  <TableCell align="right" />
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((l) => (
                  <TableRow key={l.id} hover>
                    <TableCell>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Box
                          component="img"
                          src={l.picture ? `${LISTING_IMAGE}${l.picture}` : undefined}
                          alt=""
                          sx={{ width: 64, height: 44, borderRadius: 1, objectFit: 'cover', bgcolor: 'background.neutral', flexShrink: 0 }}
                        />
                        <Link component={RouterLink} href={paths.dashboard.listing(l.id)} variant="subtitle2" color="inherit" underline="hover" sx={{ maxWidth: 320, display: 'block' }}>{l.title}</Link>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      {l.store.name || '—'}
                      {l.store.id && !l.store.approved && <Label color="warning" sx={{ ml: 1 }}>store not approved</Label>}
                    </TableCell>
                    <TableCell sx={{ textTransform: 'capitalize' }}>{l.category} · {l.city}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{fDh(l.price)} / {l.per}</TableCell>
                    <TableCell>
                      <Stack spacing={0.5} alignItems="flex-start">
                        <Label color={STATUS_COLOR[l.status] || 'default'}>{l.status}</Label>
                        {l.suspended && <Label color="error">suspended by admin</Label>}
                      </Stack>
                    </TableCell>
                    <TableCell align="right">{l.bookings}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Button size="small" color="inherit" href={`https://rents.ma/fr/${l.city}/${l.category}/${l.url}`} target="_blank" rel="noopener noreferrer">
                        View
                      </Button>
                      {l.suspended ? (
                        <Button size="small" disabled={busy === l.id} onClick={() => act(l, 'restore')}>Restore</Button>
                      ) : (
                        <Button size="small" color="error" disabled={busy === l.id} onClick={() => { setReason(''); setSuspendFor(l); }}>Suspend</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {!loading && rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>No listing matches these filters.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </TableContainer>

        <TablePagination
          component="div"
          count={meta.total || 0}
          page={(meta.page || page) - 1}
          rowsPerPage={meta.per_page || 25}
          rowsPerPageOptions={[]}
          onPageChange={(e, p) => setPage(p + 1)}
        />
      </Card>

      <ConfirmDialog
        open={Boolean(suspendFor)}
        onClose={() => setSuspendFor(null)}
        title="Suspend this listing?"
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              &quot;{suspendFor?.title}&quot; disappears from rents.ma until you restore it, even if the company reactivates it. Bookings already made are kept. The company receives this reason by email.
            </Typography>
            <TextField autoFocus multiline minRows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. The photos are not of the real vehicle." />
          </Stack>
        }
        action={
          <Button variant="contained" color="error" disabled={!suspendFor || busy === suspendFor?.id || reason.trim().length < 5} onClick={() => act(suspendFor, 'suspend', reason.trim())}>
            Suspend
          </Button>
        }
      />
    </DashboardContent>
  );
}
