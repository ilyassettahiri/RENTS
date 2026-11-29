'use client';

import { useState, useEffect } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { useSearchParams } from 'src/routes/hooks';

import { endpoints } from 'src/utils/axios';

import { useAdminList } from 'src/actions/marketplace';
import { DashboardContent } from 'src/layouts/dashboard';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';

import { fDh, fDay } from './status';
import { ExportButton } from './export-button';
import { CustomerPanel } from './customer-panel';

// Customer accounts of rents.ma (GET admin/customers) with their bookings. Click a customer to see
// their details and bookings (customer-panel.jsx).

export function CustomersView() {
  // ?q= from the header search (⌘K)
  const searchParams = useSearchParams();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(searchParams.get('open') || null);
  const urlQ = searchParams.get('q') || '';
  useEffect(() => {
    // A new header search while this page is open
    setQ(urlQ);
    setPage(1);
    setSelectedId(searchParams.get('open') || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQ]);
  const { rows, meta, loading, error } = useAdminList(endpoints.admin.customers, { q, page });
  const selected = rows.find((u) => u.id === selectedId) || null;

  return (
    <DashboardContent maxWidth="xl">
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 3 }}>
        <Typography variant="h4">Customers</Typography>
        <ExportButton
          path={endpoints.admin.customers}
          params={{ q }}
          filename="rents-customers"
          columns={[
            { label: 'Account', value: (u) => u.id },
            { label: 'Name', value: (u) => u.name },
            { label: 'Email', value: (u) => u.email },
            { label: 'Phone', value: (u) => u.phone },
            { label: 'Nationality', value: (u) => u.nationality },
            { label: 'Joined', value: (u) => u.created_at },
            { label: 'Email verified', value: (u) => (u.email_verified ? 'yes' : 'no') },
            { label: 'Bookings', value: (u) => u.bookings },
            { label: 'Last booking', value: (u) => u.last_booking_at },
            { label: 'Spent on completed rentals (DH)', value: (u) => u.spent_completed },
          ]}
        />
      </Stack>

      <Card>
        <TextField
          label="Search"
          placeholder="Name, email or phone"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          sx={{ m: 2.5, width: { xs: 'calc(100% - 40px)', md: 420 } }}
        />

        {error && <Typography sx={{ p: 3 }} color="error">Could not load the customers.</Typography>}

        <TableContainer>
          <Scrollbar>
            <Table size="small" sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Customer</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Nationality</TableCell>
                  <TableCell>Joined</TableCell>
                  <TableCell>Last sign-in</TableCell>
                  <TableCell align="right">Bookings</TableCell>
                  <TableCell>Last booking</TableCell>
                  <TableCell align="right">Completed rentals</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((u) => (
                  <TableRow key={u.id} hover onClick={() => setSelectedId(u.id)} sx={{ cursor: 'pointer' }}>
                    <TableCell>
                      <Typography variant="body2">{u.name || '—'}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {u.email}
                      </Typography>
                      {u.blocked && (
                        <Label color="error" sx={{ ml: 1 }}>
                          Suspended
                        </Label>
                      )}
                      {!u.email_verified && (
                        <Label color="warning" sx={{ ml: 1 }}>
                          Email not verified
                        </Label>
                      )}
                    </TableCell>
                    <TableCell>{u.phone || '—'}</TableCell>
                    <TableCell>{u.nationality || '—'}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(u.created_at)}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(u.last_login_at)}</TableCell>
                    <TableCell align="right">{u.bookings}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(u.last_booking_at)}</TableCell>
                    <TableCell align="right">{fDh(u.spent_completed)}</TableCell>
                  </TableRow>
                ))}
                {!loading && rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                      No customer found.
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

      <CustomerPanel customer={selected} onClose={() => setSelectedId(null)} />
    </DashboardContent>
  );
}
