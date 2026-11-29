'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Pagination from '@mui/material/Pagination';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { endpoints } from 'src/utils/axios';

import { useAdminList } from 'src/actions/marketplace';

import { Label } from 'src/components/label';

import { ROLE, describe, TYPE_LABEL } from './activity-labels';

// The activity history (GET admin/activity), newest first, 50 a page. Used on the Activity page
// (with filters), in the customer panel (?user=) and on a company's page (?store=).

function when(iso) {
  return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function ActivityList({ user, store, type: fixedType, subject, filters: showFilters = false, compact = false }) {
  const [chosenType, setType] = useState('');
  const type = fixedType || chosenType;
  const [role, setRole] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const reset = (fn) => (e) => { fn(e.target.value); setPage(1); };
  const { rows, meta, loading, error } = useAdminList(endpoints.admin.activity, { user, store, type, subject, role, from, to, page });

  return (
    <Box>
      {showFilters && (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
          <TextField select size="small" label="What" value={chosenType} onChange={reset(setType)} sx={{ minWidth: 170 }}>
            <MenuItem value="">Everything</MenuItem>
            {Object.entries(TYPE_LABEL).map(([k, v]) => (
              <MenuItem key={k} value={k}>{v}</MenuItem>
            ))}
          </TextField>
          <TextField select size="small" label="Who" value={role} onChange={reset(setRole)} sx={{ minWidth: 170 }}>
            <MenuItem value="">Anyone</MenuItem>
            <MenuItem value="customer">Customers</MenuItem>
            <MenuItem value="seller">Sellers</MenuItem>
            <MenuItem value="super-admin">rents.ma team</MenuItem>
            <MenuItem value="guest">Sign-in attempts</MenuItem>
            <MenuItem value="system">System / guests</MenuItem>
          </TextField>
          <TextField size="small" type="date" label="From" value={from} onChange={reset(setFrom)} InputLabelProps={{ shrink: true }} />
          <TextField size="small" type="date" label="To" value={to} onChange={reset(setTo)} InputLabelProps={{ shrink: true }} />
        </Stack>
      )}

      {loading && !rows.length && <CircularProgress size={24} sx={{ m: 2 }} />}
      {error && <Typography color="error">Could not load the activity.</Typography>}
      {!loading && !error && rows.length === 0 && (
        <Typography sx={{ color: 'text.secondary', py: 2 }}>Nothing recorded yet. Activity is recorded from the day this feature went live.</Typography>
      )}

      <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
        {rows.map((r) => {
          const role_ = ROLE[r.actor.role] || ROLE.system;
          return (
            <Stack key={r.id} direction={compact ? 'column' : { xs: 'column', md: 'row' }} spacing={compact ? 0.25 : 2} sx={{ py: 1.25 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 150, whiteSpace: 'nowrap' }}>{when(r.at)}</Typography>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>{describe(r)}</Typography>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                  <Label color={role_.color}>{role_.label}</Label>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {r.actor.name || ({ system: 'Automatic or guest', guest: 'Someone not signed in' }[r.actor.role] || '—')}
                    {r.target && r.target.id !== r.actor.id ? ` · about ${r.target.name || `account #${r.target.id}`}` : ''}
                  </Typography>
                  {r.store && !store && (
                    <Link component={RouterLink} href={paths.dashboard.company(r.store.id)} variant="caption" underline="hover">{r.store.name || 'Company'}</Link>
                  )}
                  {!compact && r.ip && <Typography variant="caption" sx={{ color: 'text.disabled' }}>IP {r.ip}</Typography>}
                </Stack>
              </Box>
            </Stack>
          );
        })}
      </Stack>

      {(meta.last_page || 1) > 1 && (
        <Pagination sx={{ mt: 2 }} count={meta.last_page} page={meta.page || page} onChange={(e, p) => setPage(p)} size="small" />
      )}
    </Box>
  );
}

ActivityList.propTypes = { user: PropTypes.string, store: PropTypes.string, type: PropTypes.string, subject: PropTypes.string, filters: PropTypes.bool, compact: PropTypes.bool };
