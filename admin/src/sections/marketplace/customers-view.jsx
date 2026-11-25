'use client';

import { useState } from 'react';

import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { endpoints } from 'src/utils/axios';

import { useAdminList } from 'src/actions/marketplace';
import { DashboardContent } from 'src/layouts/dashboard';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';

import { fDh, fDay } from './status';

// Customer accounts of rents.ma (GET admin/customers) with their bookings.

export function CustomersView() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { rows, meta, loading, error } = useAdminList(endpoints.admin.customers, { q, page });

  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 3 }}>
        Customers
      </Typography>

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
                  <TableCell align="right">Bookings</TableCell>
                  <TableCell>Last booking</TableCell>
                  <TableCell align="right">Completed rentals</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell>
                      <Typography variant="body2">{u.name || '—'}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {u.email}
                      </Typography>
                      {!u.email_verified && (
                        <Label color="warning" sx={{ ml: 1 }}>
                          Email not verified
                        </Label>
                      )}
                    </TableCell>
                    <TableCell>{u.phone || '—'}</TableCell>
                    <TableCell>{u.nationality || '—'}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(u.created_at)}</TableCell>
                    <TableCell align="right">{u.bookings}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(u.last_booking_at)}</TableCell>
                    <TableCell align="right">{fDh(u.spent_completed)}</TableCell>
                  </TableRow>
                ))}
                {!loading && rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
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
    </DashboardContent>
  );
}
