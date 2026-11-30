'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useSearchParams } from 'src/routes/hooks';

import { DashboardContent } from 'src/layouts/dashboard';
import { useAdminStores } from 'src/actions/marketplace';

import { Label } from 'src/components/label';

import { CompanyActions } from './company-actions';
import { fDh, fDay, APPROVAL, subscriptionLabel } from './status';

// rents.ma companies (stores), with their decisions (company-actions.jsx). "Open" shows a company's
// own page: listings, bookings, payments and reviews.

const TABS = [
  { value: 'pending_review', label: 'Waiting for review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'suspended', label: 'Suspended' },
  { value: '', label: 'All' },
  // Verification views (filtered here from all companies)
  { value: 'docs', label: 'Documents to review' },
  { value: 'unverified', label: 'Approved, not verified' },
];

const VIEWS = {
  // at least one document waiting for rents.ma
  docs: (a) => (a.verification?.to_review || 0) > 0,
  // live before verification existed: documents still to collect
  unverified: (a) => a.admin_status === 'approved' && a.verification && !a.verification.exempt && !a.verification.verified,
};

function Row({ label, value }) {
  return (
    <Stack direction="row" spacing={1} sx={{ py: 0.25 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 130 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
        {value || '—'}
      </Typography>
    </Stack>
  );
}

Row.propTypes = { label: PropTypes.string, value: PropTypes.node };

export function CompaniesView() {
  // ?tab=docs etc. opens a tab directly (links from the overview's "To do")
  const searchParams = useSearchParams();
  const urlTab = searchParams.get('tab');
  const [tab, setTab] = useState(TABS.some((t) => t.value === urlTab) ? urlTab : 'pending_review');
  const view = VIEWS[tab];
  const { stores: tabStores, pendingCount, storesLoading, storesError } = useAdminStores(view ? '' : tab);
  const { stores: allStores } = useAdminStores('');
  const stores = view ? tabStores.filter((st) => view(st.attributes)) : tabStores;
  const viewCount = (key) => allStores.filter((st) => VIEWS[key](st.attributes)).length;
  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 1 }}>
        Companies
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        A company&apos;s listings appear on rents.ma only once its store is approved. Every decision emails the company.
      </Typography>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3 }} variant="scrollable" scrollButtons="auto">
        {TABS.map((t) => (
          <Tab
            key={t.value || 'all'}
            value={t.value}
            label={
              t.value === 'pending_review' && pendingCount
                ? `${t.label} (${pendingCount})`
                : VIEWS[t.value] && viewCount(t.value)
                  ? `${t.label} (${viewCount(t.value)})`
                  : t.label
            }
          />
        ))}
      </Tabs>

      {storesLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}
      {storesError && <Typography color="error">Could not load the companies.</Typography>}
      {!storesLoading && !storesError && stores.length === 0 && (
        <Card sx={{ p: 3 }}>
          <Typography sx={{ color: 'text.secondary' }}>
            {tab === 'pending_review' ? 'No company is waiting for review.' : tab === 'docs' ? 'No document is waiting for review.' : tab === 'unverified' ? 'Every approved company is verified.' : 'No company here.'}
          </Typography>
        </Card>
      )}

      <Grid container spacing={3}>
        {stores.map((store) => {
          const a = store.attributes;
          const approval = APPROVAL[a.admin_status] || { label: a.admin_status, color: 'default' };
          const sub = subscriptionLabel(a);
          const paying = a.subscription_status !== 'free';

          return (
            <Grid key={store.id} xs={12} lg={6}>
              <Card sx={{ p: 3, height: 1, display: 'flex', flexDirection: 'column' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} sx={{ mb: 2 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" sx={{ wordBreak: 'break-word' }}>
                      {a.name || 'Unnamed store'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Applied {fDay(a.created_at)} · {a.listings_count} listings
                    </Typography>
                  </Box>
                  <Stack spacing={0.5} alignItems="flex-end">
                    <Label color={approval.color}>{approval.label}</Label>
                    {a.admin_status === 'approved' && <Label color={sub.color}>{sub.label}</Label>}
                    {a.verification && !a.verification.exempt && (
                      <Label color={a.verification.verified ? 'success' : a.verification.rejected ? 'error' : a.verification.to_review ? 'warning' : 'default'}>
                        {a.verification.verified
                          ? 'Verified business'
                          : `Documents ${a.verification.approved}/${a.verification.required} approved${a.verification.to_review ? ` · ${a.verification.to_review} to review` : ''}`}
                      </Label>
                    )}
                  </Stack>
                </Stack>

                <Row label="Owner" value={a.owner ? `${a.owner.name} · ${a.owner.email}` : null} />
                <Row label="Phone" value={a.phone || a.owner?.phone} />
                <Row label="Store email" value={a.email} />
                <Row label="City" value={a.city} />
                <Row label="Category" value={a.category} />
                <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />
                <Row label="Patente / ICE" value={[a.patente_number, a.legal_document].filter(Boolean).join(' · ')} />
                <Row label="CIN / passport" value={a.cin_passport} />
                {a.admin_status === 'approved' && paying && (
                  <Row label={a.subscription_status === 'trial' ? 'Free month until' : 'Paid until'} value={fDay(a.subscription_ends_at)} />
                )}
                {a.payments?.length > 0 && (
                  <Row
                    label="Last payments"
                    value={a.payments
                      .slice(0, 3)
                      .map((p) => `${fDay(p.created_at)} · ${fDh(p.amount)} · ${p.method === 'cash' ? 'cash' : 'transfer'}${p.reference ? ` · ${p.reference}` : ''}`)
                      .join('  |  ')}
                  />
                )}
                {a.rejection_reason && a.admin_status !== 'approved' && <Row label="Reason given" value={a.rejection_reason} />}

                <Box sx={{ flexGrow: 1 }} />
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 2 }} alignItems="center">
                  <Button size="small" variant="soft" component={RouterLink} href={paths.dashboard.company(store.id)}>
                    Open
                  </Button>
                  <CompanyActions store={store} />
                </Stack>
              </Card>
            </Grid>
          );
        })}
      </Grid>

    </DashboardContent>
  );
}
