'use client';

import { useState, useEffect } from 'react';

import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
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
import { RouterLink } from 'src/routes/components';
import { useSearchParams } from 'src/routes/hooks';

import { endpoints } from 'src/utils/axios';

import { useAdminList } from 'src/actions/marketplace';
import { DashboardContent } from 'src/layouts/dashboard';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';

import { fDh, fDay } from './status';
import { ExportButton } from './export-button';

// Every booking on rents.ma (GET admin/bookings), all companies, with filters.

const STATUS_COLOR = {
  pending: 'warning',
  upcoming: 'info',
  starting_today: 'info',
  active: 'success',
  ending_today: 'success',
  overdue: 'error',
  completed: 'default',
  canceled: 'error',
  rejected: 'error',
};
const PAYMENT = { unpaid: 'Unpaid', deposit_paid: 'Deposit paid', paid: 'Paid', partially_refunded: 'Partly refunded', refunded: 'Refunded' };
const human = (s) => (s || '').replace(/_/g, ' ');

export function BookingsView() {
  // ?q= from the header search (⌘K)
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState({ store: '', status: '', from: '', to: '', q: '' });
  const [page, setPage] = useState(1);
  const urlQ = searchParams.get('q') || '';
  useEffect(() => {
    // A new header search while this page is open
    setFilters((f) => ({ ...f, q: urlQ }));
    setPage(1);
  }, [urlQ]);
  const { rows, meta, loading, error } = useAdminList(endpoints.admin.bookings, { ...filters, page });
  const set = (key) => (e) => {
    setFilters({ ...filters, [key]: e.target.value });
    setPage(1);
  };

  return (
    <DashboardContent maxWidth="xl">
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 3 }}>
        <Typography variant="h4">Bookings</Typography>
        <ExportButton
          path={endpoints.admin.bookings}
          params={filters}
          filename="rents-bookings"
          columns={[
            { label: 'Booking', value: (b) => b.id },
            { label: 'Booked on', value: (b) => b.created_at },
            { label: 'Start', value: (b) => b.start },
            { label: 'End', value: (b) => b.end },
            { label: 'Status', value: (b) => b.status },
            { label: 'Payment', value: (b) => b.payment_status },
            { label: 'Total (DH)', value: (b) => b.total },
            { label: 'Paid (DH)', value: (b) => b.total_paid },
            { label: 'Customer', value: (b) => b.customer.name },
            { label: 'Email', value: (b) => b.customer.email },
            { label: 'Phone', value: (b) => b.customer.phone },
            { label: 'Nationality', value: (b) => b.customer.nationality },
            { label: 'Listing', value: (b) => b.listing.title },
            { label: 'Category', value: (b) => b.listing.category },
            { label: 'Company', value: (b) => b.store.name },
          ]}
        />
      </Stack>

      <Card>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ p: 2.5 }}>
          <TextField label="Search" placeholder="Customer, email, phone, listing or booking #" value={filters.q} onChange={set('q')} sx={{ flexGrow: 1 }} />
          <TextField select label="Company" value={filters.store} onChange={set('store')} sx={{ minWidth: 200 }}>
            <MenuItem value="">All companies</MenuItem>
            {(meta.stores || []).map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField select label="Status" value={filters.status} onChange={set('status')} sx={{ minWidth: 170 }}>
            <MenuItem value="">All statuses</MenuItem>
            {(meta.statuses || []).map((s) => (
              <MenuItem key={s} value={s} sx={{ textTransform: 'capitalize' }}>
                {human(s)}
              </MenuItem>
            ))}
          </TextField>
          <TextField type="date" label="Starts from" value={filters.from} onChange={set('from')} InputLabelProps={{ shrink: true }} />
          <TextField type="date" label="Starts until" value={filters.to} onChange={set('to')} InputLabelProps={{ shrink: true }} />
        </Stack>

        {error && <Typography sx={{ p: 3 }} color="error">Could not load the bookings.</Typography>}

        <TableContainer>
          <Scrollbar>
            <Table size="small" sx={{ minWidth: 1100 }}>
              <TableHead>
                <TableRow>
                  <TableCell>#</TableCell>
                  <TableCell>Booked</TableCell>
                  <TableCell>Company</TableCell>
                  <TableCell>Listing</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Dates</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell>Payment</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((b) => (
                  <TableRow key={b.id} hover>
                    <TableCell><Link component={RouterLink} href={paths.dashboard.booking(b.id)} underline="hover">#{b.id}</Link></TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(b.created_at)}</TableCell>
                    <TableCell>{b.store.name || '—'}</TableCell>
                    <TableCell sx={{ maxWidth: 240 }}>
                      <Typography variant="body2" noWrap title={b.listing.title}>
                        {b.listing.title || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{b.customer.name || '—'}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {[b.customer.phone, b.customer.email].filter(Boolean).join(' · ')}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {fDay(b.start)} → {fDay(b.end)}
                    </TableCell>
                    <TableCell>
                      <Label color={STATUS_COLOR[b.status] || 'default'} sx={{ textTransform: 'capitalize' }}>
                        {human(b.status)}
                      </Label>
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {fDh(b.total)}
                    </TableCell>
                    <TableCell>{PAYMENT[b.payment_status] || b.payment_status || '—'}</TableCell>
                  </TableRow>
                ))}
                {!loading && rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                      No booking matches these filters.
                    </TableCell>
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
    </DashboardContent>
  );
}
