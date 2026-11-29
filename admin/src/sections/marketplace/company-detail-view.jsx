'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import Grid from '@mui/material/Unstable_Grid2';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';
import { useAdminList, useAdminStores } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';

import { ReportsList } from './reports-list';
import { ActivityList } from './activity-list';
import { CompanyActions } from './company-actions';
import { CompanyMessage } from './company-message';
import { AccountControl } from './account-control';
import { VerificationPanel } from './verification-panel';
import { fDh, fDay, APPROVAL, subscriptionLabel } from './status';

// One company (store) of rents.ma: details, owner, subscription, decisions, and its listings,
// bookings, payments and reviews (the admin lists filtered on this store).

function Row({ label, value }) {
  return (
    <Stack direction="row" spacing={1} sx={{ py: 0.5 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 140 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
        {value || '—'}
      </Typography>
    </Stack>
  );
}

Row.propTypes = { label: PropTypes.string, value: PropTypes.node };

// The store description is saved as HTML by the store app's editor
function plainText(html) {
  return String(html).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

const BOOKING_COLOR = { upcoming: 'info', ongoing: 'primary', completed: 'success', canceled: 'error', pending: 'warning' };

// A table of one admin list (GET admin/...?store=id), 25 per page
function StoreList({ path, store, columns, render, empty, minWidth = 700 }) {
  const [page, setPage] = useState(1);
  const { rows, meta, loading, error } = useAdminList(path, { store, page });

  return (
    <>
      {error && <Typography sx={{ p: 3 }} color="error">Could not load this list.</Typography>}
      <TableContainer>
        <Scrollbar>
          <Table size="small" sx={{ minWidth }}>
            <TableHead>
              <TableRow>
                {columns.map((c) => (
                  <TableCell key={c.label} align={c.align}>{c.label}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id} hover>{render(r)}</TableRow>
              ))}
              {!loading && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columns.length} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>{empty}</TableCell>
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
    </>
  );
}

StoreList.propTypes = {
  path: PropTypes.string,
  store: PropTypes.string,
  columns: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.string, align: PropTypes.string })),
  render: PropTypes.func,
  empty: PropTypes.string,
  minWidth: PropTypes.number,
};

export function CompanyDetailView({ id }) {
  const { stores, storesLoading, storesError } = useAdminStores('');
  const [tab, setTab] = useState('listings');
  const store = stores.find((s) => s.id === String(id));

  if (storesLoading) {
    return (
      <DashboardContent>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      </DashboardContent>
    );
  }
  if (storesError || !store) {
    return (
      <DashboardContent>
        <Typography color={storesError ? 'error' : 'text.secondary'} sx={{ mb: 2 }}>
          {storesError ? 'Could not load the company.' : 'This company does not exist.'}
        </Typography>
        <Button component={RouterLink} href={paths.dashboard.companies} variant="outlined">Back to companies</Button>
      </DashboardContent>
    );
  }

  const a = store.attributes;
  const approval = APPROVAL[a.admin_status] || { label: a.admin_status, color: 'default' };
  const sub = subscriptionLabel(a);
  const paying = a.subscription_status !== 'free';

  return (
    <DashboardContent maxWidth="xl">
      <Button component={RouterLink} href={paths.dashboard.companies} size="small" color="inherit" sx={{ mb: 1, alignSelf: 'flex-start' }}>
        ← Companies
      </Button>

      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'flex-start' }} spacing={2} sx={{ mb: 3 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" sx={{ wordBreak: 'break-word' }}>{a.name || 'Unnamed store'}</Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
            <Label color={approval.color}>{approval.label}</Label>
            {a.admin_status === 'approved' && <Label color={sub.color}>{sub.label}</Label>}
            <Typography variant="caption" sx={{ color: 'text.secondary', alignSelf: 'center' }}>
              Applied {fDay(a.created_at)}{a.approved_at ? ` · approved ${fDay(a.approved_at)}` : ''} · {a.listings_count} listings
            </Typography>
          </Stack>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          <CompanyActions store={store} />
          <CompanyMessage store={store} />
        </Stack>
      </Stack>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid xs={12} md={4}>
          <Card sx={{ height: 1 }}>
            <CardHeader title="Company" />
            <Box sx={{ p: 3, pt: 2 }}>
              <Row label="City" value={a.city} />
              <Row label="Category" value={a.category} />
              <Row label="Address" value={a.address} />
              <Row label="Phone" value={a.phone} />
              <Row label="Store email" value={a.email} />
              <Row label="Patente / ICE" value={[a.patente_number, a.legal_document].filter(Boolean).join(' · ')} />
              <Row label="CIN / passport" value={a.cin_passport} />
              {a.rejection_reason && a.admin_status !== 'approved' && <Row label="Reason given" value={a.rejection_reason} />}
            </Box>
          </Card>
        </Grid>
        <Grid xs={12} md={4}>
          <Card sx={{ height: 1 }}>
            <CardHeader title="Owner" />
            <Box sx={{ p: 3, pt: 2 }}>
              <Row label="Name" value={a.owner?.name} />
              <Row label="Email" value={a.owner?.email} />
              <Row label="Phone" value={a.owner?.phone} />
              <Row label="Account since" value={a.owner ? fDay(a.owner.since) : null} />
              <Row label="Last sign-in" value={a.owner?.last_login_at ? fDay(a.owner.last_login_at) : 'Not recorded yet'} />
              <Row label="Account" value={a.owner ? (a.owner.blocked ? <Label color="error">Suspended</Label> : <Label color="success">Active</Label>) : null} />
              {a.owner && (
                <Box sx={{ mt: 1.5 }}>
                  <AccountControl user={{ id: a.owner.id, name: a.owner.name, email: a.owner.email, blocked: a.owner.blocked }} isSeller />
                </Box>
              )}
            </Box>
          </Card>
        </Grid>
        <Grid xs={12} md={4}>
          <Card sx={{ height: 1 }}>
            <CardHeader title="Subscription" />
            <Box sx={{ p: 3, pt: 2 }}>
              <Row label="Plan" value={paying ? (a.subscription_status === 'trial' ? 'Free month' : 'Monthly') : 'Free (owner)'} />
              {paying && a.admin_status === 'approved' && (
                <>
                  <Row label={a.subscription_status === 'trial' ? 'Free month until' : 'Paid until'} value={fDay(a.subscription_ends_at)} />
                  <Row label="Hidden from" value={a.hidden_from ? fDay(a.hidden_from) : null} />
                </>
              )}
              <Row
                label="Last payment"
                value={a.payments?.[0] ? `${fDay(a.payments[0].created_at)} · ${fDh(a.payments[0].amount)}` : 'None yet'}
              />
              {a.description && <Row label="Description" value={plainText(a.description)} />}
            </Box>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mb: 3 }}>
        <VerificationPanel storeId={store.id} />
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardHeader title="Reports from travellers" subheader="Problems reported about this company or its listings, open and resolved." />
        <ReportsList status="all" store={store.id} showStore={false} emptyText="No reports about this company." />
      </Card>

      <Card>
        <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ px: 2.5 }} variant="scrollable">
          <Tab value="listings" label="Listings" />
          <Tab value="bookings" label="Bookings" />
          <Tab value="payments" label="Payments" />
          <Tab value="reviews" label="Reviews" />
          <Tab value="activity" label="Activity" />
        </Tabs>

        {tab === 'listings' && (
          <StoreList
            path={endpoints.admin.listings}
            store={store.id}
            empty="No listing yet."
            columns={[{ label: 'Listing' }, { label: 'Category' }, { label: 'City' }, { label: 'Price', align: 'right' }, { label: 'Status' }, { label: 'Bookings', align: 'right' }]}
            render={(l) => (
              <>
                <TableCell>
                  <Button size="small" color="inherit" sx={{ px: 0.5, minWidth: 0, textTransform: 'none', textAlign: 'left' }} component={RouterLink} href={paths.dashboard.listing(l.id)}>
                    {l.title || 'Untitled'}
                  </Button>
                </TableCell>
                <TableCell>{l.category || '—'}</TableCell>
                <TableCell>{l.city || '—'}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{fDh(l.price)} / {l.per}</TableCell>
                <TableCell>
                  {l.suspended ? <Label color="error">Suspended by rents.ma</Label> : <Label color={l.status === 'active' ? 'success' : 'default'}>{l.status}</Label>}
                </TableCell>
                <TableCell align="right">{l.bookings}</TableCell>
              </>
            )}
          />
        )}

        {tab === 'bookings' && (
          <StoreList
            path={endpoints.admin.bookings}
            store={store.id}
            empty="No booking yet."
            minWidth={820}
            columns={[{ label: '#' }, { label: 'Customer' }, { label: 'Listing' }, { label: 'Dates' }, { label: 'Status' }, { label: 'Total', align: 'right' }]}
            render={(b) => (
              <>
                <TableCell><Link component={RouterLink} href={paths.dashboard.booking(b.id)} underline="hover">#{b.id}</Link></TableCell>
                <TableCell>
                  <Typography variant="body2">{b.customer.name || '—'}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>{b.customer.phone || b.customer.email}</Typography>
                </TableCell>
                <TableCell>{b.listing.title || '—'}</TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(b.start)} → {fDay(b.end)}</TableCell>
                <TableCell><Label color={BOOKING_COLOR[b.status] || 'default'}>{b.status}</Label></TableCell>
                <TableCell align="right">{fDh(b.total)}</TableCell>
              </>
            )}
          />
        )}

        {tab === 'payments' && (
          <StoreList
            path={endpoints.admin.payments}
            store={store.id}
            empty="No payment recorded yet."
            columns={[{ label: 'Date' }, { label: 'Amount', align: 'right' }, { label: 'Method' }, { label: 'Reference' }, { label: 'Status' }]}
            render={(p) => (
              <>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(p.date)}</TableCell>
                <TableCell align="right">{fDh(p.amount)}</TableCell>
                <TableCell>{p.method === 'cash' ? 'Cash' : 'Bank transfer'}</TableCell>
                <TableCell>{p.reference || '—'}</TableCell>
                <TableCell><Label color={p.status === 'succeeded' ? 'success' : 'default'}>{p.status}</Label></TableCell>
              </>
            )}
          />
        )}

        {tab === 'reviews' && (
          <StoreList
            path={endpoints.admin.reviews}
            store={store.id}
            empty="No review yet."
            columns={[{ label: 'Date' }, { label: 'Rating' }, { label: 'Review' }, { label: 'Listing' }, { label: 'Author' }, { label: 'Status' }]}
            render={(r) => (
              <>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(r.created_at)}</TableCell>
                <TableCell>{'★'.repeat(r.rating)}</TableCell>
                <TableCell sx={{ maxWidth: 360 }}>{r.text || '—'}</TableCell>
                <TableCell>{r.listing || '—'}</TableCell>
                <TableCell>{r.author || '—'}</TableCell>
                <TableCell><Label color={r.status === 'published' ? 'success' : 'default'}>{r.status}</Label></TableCell>
              </>
            )}
          />
        )}
        {tab === 'activity' && (
          <Box sx={{ p: 2.5 }}>
            <ActivityList store={store.id} filters />
          </Box>
        )}
      </Card>
      <Typography variant="caption" sx={{ display: 'block', mt: 2, color: 'text.secondary' }}>
        To hide a review or suspend a listing, use the Reviews and Listings pages.
      </Typography>
    </DashboardContent>
  );
}

CompanyDetailView.propTypes = { id: PropTypes.string };
