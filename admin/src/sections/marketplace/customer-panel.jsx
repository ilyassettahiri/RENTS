'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Pagination from '@mui/material/Pagination';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { endpoints } from 'src/utils/axios';

import { useAdminList } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

import { fDh, fDay } from './status';
import { ActivityList } from './activity-list';
import { AccountControl } from './account-control';

// One customer account: contact details and every booking made with this account
// (GET admin/bookings?customer=<id>), opened from the Customers page.

const BOOKING_COLOR = { upcoming: 'info', ongoing: 'primary', completed: 'success', canceled: 'error', pending: 'warning' };

function Row({ label, children }) {
  return (
    <Stack direction="row" spacing={1} sx={{ py: 0.5 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 120 }}>
        {label}
      </Typography>
      <Typography component="div" variant="body2" sx={{ wordBreak: 'break-word' }}>
        {children || '—'}
      </Typography>
    </Stack>
  );
}

Row.propTypes = { label: PropTypes.string, children: PropTypes.node };

function CustomerBookings({ id }) {
  const [page, setPage] = useState(1);
  const { rows, meta, loading, error } = useAdminList(endpoints.admin.bookings, { customer: id, page });

  if (loading && !rows.length) return <CircularProgress size={24} sx={{ m: 2 }} />;
  if (error) return <Typography color="error">Could not load the bookings.</Typography>;
  if (!rows.length) return <Typography sx={{ color: 'text.secondary' }}>No booking with this account.</Typography>;

  return (
    <Stack spacing={1.5}>
      {rows.map((b) => (
        <Box key={b.id} sx={{ p: 1.5, borderRadius: 1, border: (t) => `1px solid ${t.vars.palette.divider}` }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
            <Typography variant="subtitle2">
              <Link component={RouterLink} href={paths.dashboard.booking(b.id)} color="inherit" underline="hover">#{b.id}</Link> · {b.listing.title || '—'}
            </Typography>
            <Label color={BOOKING_COLOR[b.status] || 'default'}>{b.status}</Label>
          </Stack>
          <Typography variant="caption" component="div" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {fDay(b.start)} → {fDay(b.end)} · {fDh(b.total)} · {b.payment_status}
          </Typography>
          {b.store.id && (
            <Link component={RouterLink} href={paths.dashboard.company(b.store.id)} variant="caption" underline="hover">
              {b.store.name || 'Company'}
            </Link>
          )}
        </Box>
      ))}
      {(meta.last_page || 1) > 1 && <Pagination count={meta.last_page} page={meta.page || page} onChange={(e, p) => setPage(p)} size="small" />}
    </Stack>
  );
}

CustomerBookings.propTypes = { id: PropTypes.string };

export function CustomerPanel({ customer, onClose }) {
  return (
    <Drawer anchor="right" open={Boolean(customer)} onClose={onClose} PaperProps={{ sx: { width: { xs: 1, sm: 460 } } }}>
      {customer && (
        <Box sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" sx={{ wordBreak: 'break-word' }}>{customer.name || customer.email}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Customer account #{customer.id} · joined {fDay(customer.created_at)}
              </Typography>
            </Box>
            <IconButton onClick={onClose} aria-label="Close">
              <Iconify icon="mingcute:close-line" />
            </IconButton>
          </Stack>

          <Row label="Email">
            {customer.email ? <Link href={`mailto:${customer.email}`}>{customer.email}</Link> : null}
            {customer.email && !customer.email_verified && <Label color="warning" sx={{ ml: 1 }}>Not verified</Label>}
          </Row>
          <Row label="Phone">{customer.phone ? <Link href={`tel:${customer.phone}`}>{customer.phone}</Link> : null}</Row>
          <Row label="Nationality">{customer.nationality}</Row>
          <Row label="Bookings">{String(customer.bookings)}</Row>
          <Row label="Last booking">{customer.last_booking_at ? fDay(customer.last_booking_at) : null}</Row>
          <Row label="Completed rentals">{fDh(customer.spent_completed)}</Row>
          <Row label="Last sign-in">{customer.last_login_at ? fDay(customer.last_login_at) : 'Not recorded yet'}</Row>
          <Row label="Account">{customer.blocked ? <Label color="error">Suspended</Label> : <Label color="success">Active</Label>}</Row>
          <Box sx={{ mt: 1.5 }}>
            <AccountControl user={customer} />
          </Box>

          <Divider sx={{ my: 2.5, borderStyle: 'dashed' }} />
          <Typography variant="subtitle1" sx={{ mb: 1.5 }}>
            Bookings
          </Typography>
          <CustomerBookings id={customer.id} />

          <Divider sx={{ my: 2.5, borderStyle: 'dashed' }} />
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            Activity
          </Typography>
          <ActivityList user={customer.id} compact />
        </Box>
      )}
    </Drawer>
  );
}

CustomerPanel.propTypes = {
  customer: PropTypes.shape({ id: PropTypes.string, name: PropTypes.string, email: PropTypes.string }),
  onClose: PropTypes.func,
};
