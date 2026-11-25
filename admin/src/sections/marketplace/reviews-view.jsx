'use client';

import { useState } from 'react';

import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Rating from '@mui/material/Rating';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';
import { useAdminList, setReviewStatus } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Scrollbar } from 'src/components/scrollbar';

import { fDay } from './status';

// All reviews on rents.ma (GET admin/reviews). A hidden review no longer counts in the listing's
// rating and is not shown on the site; it can be shown again.

const TABS = [
  { value: '', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'hidden', label: 'Hidden' },
];

export function ReviewsView() {
  const [status, setStatus] = useState('');
  const [store, setStore] = useState('');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(null);
  const { rows, meta, loading, error } = useAdminList(endpoints.admin.reviews, { status, store, page });

  const toggle = async (review) => {
    const next = review.status === 'hidden' ? 'published' : 'hidden';
    setBusy(review.id);
    try {
      await setReviewStatus(review.id, next);
      toast.success(next === 'hidden' ? 'Review hidden from rents.ma.' : 'Review published again.');
    } catch (e) {
      toast.error(e?.message || 'Could not change the review.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 3 }}>
        Reviews
      </Typography>

      <Card>
        <Tabs
          value={status}
          onChange={(e, v) => {
            setStatus(v);
            setPage(1);
          }}
          sx={{ px: 2.5 }}
        >
          {TABS.map((t) => (
            <Tab key={t.value || 'all'} value={t.value} label={t.label} />
          ))}
        </Tabs>
        <TextField
          select
          label="Company"
          value={store}
          onChange={(e) => {
            setStore(e.target.value);
            setPage(1);
          }}
          sx={{ m: 2.5, minWidth: 240 }}
        >
          <MenuItem value="">All companies</MenuItem>
          {(meta.stores || []).map((s) => (
            <MenuItem key={s.id} value={s.id}>
              {s.name}
            </MenuItem>
          ))}
        </TextField>

        {error && <Typography sx={{ p: 3 }} color="error">Could not load the reviews.</Typography>}

        <TableContainer>
          <Scrollbar>
            <Table size="small" sx={{ minWidth: 1000 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Rating</TableCell>
                  <TableCell>Review</TableCell>
                  <TableCell>Listing</TableCell>
                  <TableCell>Company</TableCell>
                  <TableCell>Author</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id} hover>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(r.created_at)}</TableCell>
                    <TableCell>
                      <Rating value={r.rating} readOnly size="small" />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 360 }}>
                      <Typography variant="body2">{r.text || '—'}</Typography>
                    </TableCell>
                    <TableCell sx={{ maxWidth: 200 }}>
                      <Typography variant="body2" noWrap title={r.listing}>
                        {r.listing || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>{r.store || '—'}</TableCell>
                    <TableCell>{r.author || '—'}</TableCell>
                    <TableCell>
                      <Label color={r.status === 'published' ? 'success' : 'default'}>{r.status}</Label>
                    </TableCell>
                    <TableCell>
                      {r.status !== 'archived' && (
                        <Button size="small" color={r.status === 'hidden' ? 'primary' : 'error'} disabled={busy === r.id} onClick={() => toggle(r)}>
                          {r.status === 'hidden' ? 'Publish' : 'Hide'}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {!loading && rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                      No review here.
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
