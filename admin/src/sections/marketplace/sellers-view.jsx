'use client';

import { useState } from 'react';

import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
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

import { fDay, APPROVAL, subscriptionLabel } from './status';

// Store accounts of rents.ma (GET admin/sellers): their store, listings and bookings received.
// Customers have their own page.

export function SellersView() {
  const [store, setStore] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { rows, meta, loading, error } = useAdminList(endpoints.admin.sellers, { store, q, page });

  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 1 }}>
        Sellers
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Store accounts (companies). To approve a store or record a payment, use Companies.
      </Typography>

      <Card>
        <Tabs value={store} onChange={(e, v) => { setStore(v); setPage(1); }} sx={{ px: 2.5 }}>
          <Tab value="" label="All" />
          <Tab value="with" label="With a store" />
          <Tab value="without" label={`No store yet${meta.without_store ? ` (${meta.without_store})` : ''}`} />
        </Tabs>
        <TextField
          label="Search"
          placeholder="Name, email, phone or store"
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
          sx={{ m: 2.5, width: { xs: 'calc(100% - 40px)', md: 420 } }}
        />

        {error && <Typography sx={{ p: 3 }} color="error">Could not load the sellers.</Typography>}

        <TableContainer>
          <Scrollbar>
            <Table size="small" sx={{ minWidth: 1050 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Seller</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Store</TableCell>
                  <TableCell>Approval</TableCell>
                  <TableCell>Subscription</TableCell>
                  <TableCell align="right">Listings (active)</TableCell>
                  <TableCell align="right">Bookings received</TableCell>
                  <TableCell>Joined</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((u) => {
                  const approval = u.store ? APPROVAL[u.store.admin_status] || { label: u.store.admin_status, color: 'default' } : null;
                  const sub = u.store ? subscriptionLabel({ ...u.store, stage: null }) : null;
                  return (
                    <TableRow key={u.id} hover>
                      <TableCell>
                        <Typography variant="body2">{u.name || '—'}</Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>{u.email}</Typography>
                        {!u.email_verified && <Label color="warning" sx={{ ml: 1 }}>Email not verified</Label>}
                      </TableCell>
                      <TableCell>{u.phone || '—'}</TableCell>
                      <TableCell>
                        {u.store ? (
                          <Button size="small" color="inherit" sx={{ px: 0.5, minWidth: 0, textTransform: 'none' }} href={u.store.url ? `https://rents.ma/fr/store/${u.store.url}` : undefined} target="_blank" rel="noopener noreferrer">
                            {u.store.name || 'Unnamed store'}
                          </Button>
                        ) : (
                          <Label color="default">No store yet</Label>
                        )}
                      </TableCell>
                      <TableCell>{approval ? <Label color={approval.color}>{approval.label}</Label> : '—'}</TableCell>
                      <TableCell>{sub ? <Label color={sub.color}>{sub.label}</Label> : '—'}</TableCell>
                      <TableCell align="right">
                        {u.listings.total} ({u.listings.active})
                      </TableCell>
                      <TableCell align="right">{u.bookings_received}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(u.created_at)}</TableCell>
                    </TableRow>
                  );
                })}
                {!loading && rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>No seller found.</TableCell>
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
