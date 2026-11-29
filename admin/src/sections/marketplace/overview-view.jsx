'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Grid from '@mui/material/Unstable_Grid2';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { DashboardContent } from 'src/layouts/dashboard';
import { useMarketplaceOverview } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { TrendsChart } from './trends-chart';
import { ActivityFeed } from './activity-feed';
import { fDh, fDay, APPROVAL, subscriptionLabel } from './status';

// The rents.ma marketplace at a glance (GET admin/overview), for the super-admin.

function Stat({ title, value, sub, icon, color = 'primary' }) {
  return (
    <Card sx={{ p: 3, height: 1 }}>
      <Stack direction="row" alignItems="center" spacing={2}>
        <Box
          sx={{
            width: 48,
            height: 48,
            flexShrink: 0,
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: `${color}.main`,
            bgcolor: (theme) => alpha(theme.palette[color]?.main || theme.palette.primary.main, 0.12),
          }}
        >
          <Iconify icon={icon} width={26} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
            {title}
          </Typography>
          <Typography variant="h4">{value}</Typography>
          {sub && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {sub}
            </Typography>
          )}
        </Box>
      </Stack>
    </Card>
  );
}

Stat.propTypes = {
  title: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  sub: PropTypes.string,
  icon: PropTypes.string,
  color: PropTypes.string,
};

export function MarketplaceOverviewView() {
  const { overview: d, overviewLoading, overviewError } = useMarketplaceOverview();

  if (overviewLoading) {
    return (
      <DashboardContent>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      </DashboardContent>
    );
  }
  if (overviewError || !d) {
    return (
      <DashboardContent>
        <Typography color="error">Could not load the marketplace overview.</Typography>
      </DashboardContent>
    );
  }

  const c = d.companies;
  const s = c.subscriptions;

  return (
    <DashboardContent maxWidth="xl">
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h4">rents.ma overview</Typography>
        <Button component={RouterLink} href={paths.dashboard.companies} variant="contained">
          Companies{c.pending_review ? ` (${c.pending_review} waiting)` : ''}
        </Button>
      </Stack>

      <Grid container spacing={3}>
        <Grid xs={12} sm={6} md={3}>
          <Stat title="Companies" value={c.total} sub={`${c.approved} approved · ${c.free} free (owner)`} icon="solar:shop-bold-duotone" />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <Stat title="Waiting for review" value={c.pending_review} sub={`${c.rejected} rejected · ${c.suspended} suspended`} icon="solar:hourglass-bold-duotone" color="warning" />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <Stat title="Subscription income this month" value={fDh(d.income.this_month.amount)} sub={`${d.income.this_month.count} payments · last month ${fDh(d.income.last_month.amount)}`} icon="solar:wallet-money-bold-duotone" color="success" />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <Stat title="Subscriptions" value={`${s.paid} paid`} sub={`${s.free_month} free month · ${s.payment_due} due · ${s.hidden} hidden`} icon="solar:card-bold-duotone" color="info" />
        </Grid>
        <Grid xs={12} sm={6} md={4}>
          <Stat title="Listings online" value={d.listings.online} sub={`of ${d.listings.total} listings`} icon="solar:scooter-bold-duotone" />
        </Grid>
        <Grid xs={12} sm={6} md={4}>
          <Stat title="Bookings this month" value={d.bookings.this_month} sub={`${d.bookings.total} in total`} icon="solar:calendar-mark-bold-duotone" color="secondary" />
        </Grid>
        <Grid xs={12} sm={6} md={4}>
          <Stat title="Customers" value={d.accounts.customers} sub={`${d.accounts.customers_new_this_month} new this month · ${d.accounts.sellers} store accounts`} icon="solar:users-group-rounded-bold-duotone" color="warning" />
        </Grid>

        {d.trends?.length > 0 && (
          <Grid xs={12} lg={8}>
            <TrendsChart trends={d.trends} />
          </Grid>
        )}
        <Grid xs={12} lg={d.trends?.length > 0 ? 4 : 12}>
          <ActivityFeed />
        </Grid>

        <Grid xs={12}>
          <Card>
            <CardHeader title="Needs attention" subheader={`Subscriptions ending within 7 days, payments due (${d.grace_days} grace days) and hidden stores`} />
            {d.attention.length === 0 ? (
              <Typography sx={{ p: 3, color: 'text.secondary' }}>Nothing to follow up right now.</Typography>
            ) : (
              <TableContainer>
                <Scrollbar>
                  <Table size="small" sx={{ minWidth: 720 }}>
                    <TableHead>
                      <TableRow>
                        <TableCell>Company</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Ends</TableCell>
                        <TableCell>Hidden from</TableCell>
                        <TableCell>Contact</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {d.attention.map((row) => {
                        const sub = subscriptionLabel({ ...row, admin_status: 'approved' });
                        return (
                          <TableRow key={row.id} hover>
                            <TableCell>
                              <Link component={RouterLink} href={paths.dashboard.company(row.id)} color="inherit" underline="hover">{row.name || '—'}</Link>
                            </TableCell>
                            <TableCell>
                              <Label color={sub.color}>{sub.label}</Label>
                            </TableCell>
                            <TableCell>{fDay(row.ends_at)}</TableCell>
                            <TableCell>{fDay(row.hidden_from)}</TableCell>
                            <TableCell sx={{ whiteSpace: 'nowrap' }}>
                              {[row.phone, row.email].filter(Boolean).join(' · ')}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </Scrollbar>
              </TableContainer>
            )}
          </Card>
        </Grid>

        <Grid xs={12}>
          <Card>
            <CardHeader title="Companies" subheader="Listings, bookings and subscription of each company" />
            <TableContainer>
              <Scrollbar>
                <Table size="small" sx={{ minWidth: 900 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Company</TableCell>
                      <TableCell>Approval</TableCell>
                      <TableCell>Subscription</TableCell>
                      <TableCell>Paid / free until</TableCell>
                      <TableCell align="right">Listings online</TableCell>
                      <TableCell align="right">Bookings this month</TableCell>
                      <TableCell align="right">Bookings total</TableCell>
                      <TableCell>Last payment</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {d.stores.map((row) => {
                      const approval = APPROVAL[row.admin_status] || { label: row.admin_status, color: 'default' };
                      const sub = subscriptionLabel(row);
                      return (
                        <TableRow key={row.id} hover>
                          <TableCell>
                            <Link component={RouterLink} href={paths.dashboard.company(row.id)} variant="subtitle2" color="inherit" underline="hover" sx={{ display: 'block' }}>{row.name || '—'}</Link>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {row.city || ''}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Label color={approval.color}>{approval.label}</Label>
                          </TableCell>
                          <TableCell>
                            <Label color={sub.color}>{sub.label}</Label>
                          </TableCell>
                          <TableCell>{fDay(row.ends_at)}</TableCell>
                          <TableCell align="right">
                            {row.listings_online} / {row.listings_total}
                          </TableCell>
                          <TableCell align="right">{row.bookings_this_month}</TableCell>
                          <TableCell align="right">{row.bookings_total}</TableCell>
                          <TableCell>{fDay(row.last_payment_at)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Scrollbar>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="caption" sx={{ display: 'block', mt: 2, color: 'text.disabled' }}>
        Updated {new Date(d.generated_at).toLocaleString('en-GB')}
      </Typography>
    </DashboardContent>
  );
}
