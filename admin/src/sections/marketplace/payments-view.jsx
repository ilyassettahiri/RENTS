'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { endpoints } from 'src/utils/axios';

import { useAdminList } from 'src/actions/marketplace';
import { DashboardContent } from 'src/layouts/dashboard';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';

import { fDh, fDay } from './status';
import { ExportButton } from './export-button';
import { ReceiptsToConfirm } from './receipts-to-confirm';

// Subscription payments recorded on rents.ma (GET admin/payments), with the last 12 months.

function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'short' });
}

export function PaymentsView() {
  const [store, setStore] = useState('');
  const [page, setPage] = useState(1);
  const { rows, meta, loading, error } = useAdminList(endpoints.admin.payments, { store, page });
  const months = meta.months || [];
  const max = Math.max(1, ...months.map((m) => m.amount));

  return (
    <DashboardContent maxWidth="xl">
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }} flexWrap="wrap" gap={2}>
        <Typography variant="h4">Subscription payments</Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField select size="small" label="Company" value={store} onChange={(e) => { setStore(e.target.value); setPage(1); }} sx={{ minWidth: 220 }}>
            <MenuItem value="">All companies</MenuItem>
            {(meta.stores || []).map((s) => (
              <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
            ))}
          </TextField>
          <ExportButton
            path={endpoints.admin.payments}
            params={{ store }}
            filename="rents-subscription-payments"
            columns={[
              { label: 'Date', value: (x) => x.date },
              { label: 'Company', value: (x) => x.store.name },
              { label: 'Amount', value: (x) => x.amount },
              { label: 'Currency', value: (x) => x.currency },
              { label: 'Method', value: (x) => x.method },
              { label: 'Reference', value: (x) => x.reference },
              { label: 'Status', value: (x) => x.status },
            ]}
          />
        </Stack>
      </Stack>

      <ReceiptsToConfirm />

      <Card sx={{ mb: 3 }}>
        <CardHeader title={`Last 12 months · ${fDh(months.reduce((t, m) => t + m.amount, 0))}`} subheader={`All time: ${fDh(meta.total_amount)}`} />
        <Stack direction="row" alignItems="flex-end" spacing={1} sx={{ px: 3, pb: 3, pt: 2, height: 200 }}>
          {months.map((m) => (
            <Tooltip key={m.month} title={`${m.month}: ${fDh(m.amount)} (${m.count} payments)`}>
              <Stack alignItems="center" spacing={1} sx={{ flex: 1, height: 1, justifyContent: 'flex-end' }}>
                <Box sx={{ width: 1, maxWidth: 36, height: `${Math.max(2, (m.amount / max) * 100)}%`, borderRadius: 0.75, bgcolor: m.amount ? 'primary.main' : 'divider' }} />
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{monthLabel(m.month)}</Typography>
              </Stack>
            </Tooltip>
          ))}
        </Stack>
      </Card>

      <Card>
        {error && <Typography sx={{ p: 3 }} color="error">Could not load the payments.</Typography>}
        <TableContainer>
          <Scrollbar>
            <Table size="small" sx={{ minWidth: 760 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Company</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Method</TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((p) => (
                  <TableRow key={p.id} hover>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(p.date)}</TableCell>
                    <TableCell>{p.store.name || '—'}</TableCell>
                    <TableCell align="right">{fDh(p.amount)}</TableCell>
                    <TableCell>{p.method === 'cash' ? 'Cash' : 'Bank transfer'}</TableCell>
                    <TableCell>{p.reference || '—'}</TableCell>
                    <TableCell><Label color={p.status === 'succeeded' ? 'success' : 'default'}>{p.status}</Label></TableCell>
                  </TableRow>
                ))}
                {!loading && rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>No payment recorded yet.</TableCell>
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
