'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useReports, updateReport } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { fDay } from './status';
import { REPORT_REASON } from './activity-labels';

// Problems reported by travellers (GET admin/reports). Used on the Reports page and on a
// company's page (store=…). Resolve with an internal note (the traveller and the company are
// not emailed: write to them yourself, e.g. with "Email this company").

const REASON_COLOR = { scam: 'error', safety: 'error', no_show: 'warning', different_price: 'warning', not_as_described: 'info', other: 'default' };
const SOURCE = { listing: 'listing page', store: 'company page', chat: 'chat' };

export function ReportsList({ status = 'open', store = '', showStore = true, emptyText = 'No reports.' }) {
  const { reports, loading, error } = useReports({ status, store });
  const [resolving, setResolving] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(null);

  const save = async (report, body, done) => {
    setBusy(report.id);
    try {
      await updateReport(report.id, body);
      toast.success(done);
      setResolving(null);
    } catch (e) {
      const first = e?.errors && Object.values(e.errors)[0]?.[0];
      toast.error(first || e?.message || 'The action failed.');
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <Box sx={{ p: 3 }}><CircularProgress size={24} /></Box>;
  if (error) return <Typography color="error" sx={{ p: 3 }}>Could not load the reports.</Typography>;
  if (reports.length === 0) return <Typography variant="body2" sx={{ p: 3, color: 'text.secondary' }}>{emptyText}</Typography>;

  return (
    <>
      <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
        {reports.map((r) => (
          <Stack key={r.id} direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ p: 2.5 }}>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
                <Label color={REASON_COLOR[r.reason] || 'default'}>{REPORT_REASON[r.reason] || r.reason}</Label>
                {r.status === 'resolved' && <Label color="success">Resolved</Label>}
                {showStore && r.store && (
                  <Link component={RouterLink} href={paths.dashboard.company(r.store.id)} variant="subtitle2" color="inherit">{r.store.name}</Link>
                )}
                {r.listing && (
                  <Link component={RouterLink} href={paths.dashboard.listing(r.listing.id)} variant="body2" sx={{ color: 'text.secondary' }}>· {r.listing.title}</Link>
                )}
                {showStore && r.store_reports > 1 && <Label color="error" variant="soft">{r.store_reports} reports about this company</Label>}
              </Stack>

              <Typography variant="body2" sx={{ whiteSpace: 'pre-line', wordBreak: 'break-word', mb: 0.75 }}>{r.message}</Typography>

              <Typography variant="caption" component="div" sx={{ color: 'text.secondary' }}>
                {fDay(r.created_at)} · from {r.name ? `${r.name} ` : ''}
                <Link href={`mailto:${r.email}`} color="inherit" underline="always">{r.email}</Link>
                {r.has_account ? ' (account)' : ' (no account)'}
                {SOURCE[r.source] ? ` · sent from the ${SOURCE[r.source]}` : ''}
                {r.reservation_id && (
                  <>
                    {' · '}
                    <Link component={RouterLink} href={paths.dashboard.booking(r.reservation_id)} color="inherit" underline="always">their booking #{r.reservation_id}</Link>
                  </>
                )}
              </Typography>

              {r.admin_note && (
                <Typography variant="caption" component="div" sx={{ mt: 0.75, p: 1, borderRadius: 1, bgcolor: 'background.neutral' }}>
                  Note{r.resolved_at ? ` (resolved ${fDay(r.resolved_at)})` : ''}: {r.admin_note}
                </Typography>
              )}
            </Box>

            <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ flexShrink: 0 }}>
              {r.status === 'open' ? (
                <Button size="small" variant="contained" color="success" disabled={busy === r.id} onClick={() => { setNote(r.admin_note || ''); setResolving(r); }}>
                  Resolve
                </Button>
              ) : (
                <Button size="small" variant="outlined" color="inherit" disabled={busy === r.id} onClick={() => save(r, { status: 'open' }, 'Report reopened.')}>
                  Reopen
                </Button>
              )}
            </Stack>
          </Stack>
        ))}
      </Stack>

      <ConfirmDialog
        open={Boolean(resolving)}
        onClose={() => !busy && setResolving(null)}
        title="Mark this report as resolved?"
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Nobody is emailed. Write what you did, for the team and for later reports about this company.
            </Typography>
            <TextField autoFocus multiline minRows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Called the company, the deposit was refunded." inputProps={{ maxLength: 2000 }} />
          </Stack>
        }
        action={
          <Button variant="contained" color="success" disabled={Boolean(busy)} onClick={() => save(resolving, { status: 'resolved', admin_note: note.trim() }, 'Report resolved.')}>
            Resolve
          </Button>
        }
      />
    </>
  );
}

ReportsList.propTypes = {
  status: PropTypes.oneOf(['open', 'resolved', 'all']),
  store: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  showStore: PropTypes.bool,
  emptyText: PropTypes.string,
};
