'use client';

import useSWR from 'swr';
import { useMemo } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fetcher, endpoints } from 'src/utils/axios';

import { Iconify } from 'src/components/iconify';

import { fDh } from './status';

// Latest activity on rents.ma for the overview: newest bookings, reviews, subscription payments,
// store accounts, customers and listings, mixed by date. Built from the first page of each admin
// list (all newest first), so no extra API.

const LIMIT = 12;
const opts = { revalidateOnFocus: true };

const withQ = (path, value, extra = '') => `${path}?${new URLSearchParams({ q: String(value) }).toString()}${extra}`;

function ago(iso) {
  if (!iso) return '';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function useList(path) {
  const { data } = useSWR(path, fetcher, opts);
  return data?.data || [];
}

export function ActivityFeed() {
  const bookings = useList(endpoints.admin.bookings);
  const reviews = useList(endpoints.admin.reviews);
  const payments = useList(endpoints.admin.payments);
  const sellers = useList(endpoints.admin.sellers);
  const customers = useList(endpoints.admin.customers);
  const listings = useList(endpoints.admin.listings);

  const items = useMemo(() => {
    const all = [
      ...bookings.map((b) => ({
        key: `b${b.id}`, date: b.created_at, icon: 'solar:calendar-mark-bold-duotone', color: 'secondary',
        title: `Booking #${b.id} · ${b.customer.name || 'Guest'}`,
        sub: [b.listing.title, b.store.name, fDh(b.total)].filter(Boolean).join(' · '),
        path: withQ(paths.dashboard.bookings, b.id),
      })),
      ...reviews.map((r) => ({
        key: `r${r.id}`, date: r.created_at, icon: 'solar:star-bold-duotone', color: r.rating <= 2 ? 'error' : 'warning',
        title: `${'★'.repeat(r.rating)} review by ${r.author || 'a customer'}`,
        sub: [r.listing, r.store].filter(Boolean).join(' · '),
        path: paths.dashboard.reviews,
      })),
      ...payments.map((p) => ({
        key: `p${p.id}`, date: p.date, icon: 'solar:wallet-money-bold-duotone', color: 'success',
        title: `Payment ${fDh(p.amount)} · ${p.store.name || 'Company'}`,
        sub: p.method === 'cash' ? 'Cash' : 'Bank transfer',
        path: p.store.id ? paths.dashboard.company(p.store.id) : paths.dashboard.payments,
      })),
      ...sellers.map((u) => ({
        key: `s${u.id}`, date: u.created_at, icon: 'solar:shop-bold-duotone', color: 'info',
        title: `New store account · ${u.name || u.email}`,
        sub: u.store ? `Store: ${u.store.name || 'unnamed'}` : 'No store yet',
        path: u.store ? paths.dashboard.company(u.store.id) : withQ(paths.dashboard.sellers, u.email || u.name),
      })),
      ...customers.map((u) => ({
        key: `c${u.id}`, date: u.created_at, icon: 'solar:user-plus-bold-duotone', color: 'primary',
        title: `New customer · ${u.name || u.email}`,
        sub: u.nationality || u.email,
        path: withQ(paths.dashboard.customers, u.email || u.name, `&open=${u.id}`),
      })),
      ...listings.map((l) => ({
        key: `l${l.id}`, date: l.created_at, icon: 'solar:scooter-bold-duotone', color: 'info',
        title: `New listing · ${l.title || 'Untitled'}`,
        sub: [l.store.name, l.category, l.city].filter(Boolean).join(' · '),
        path: withQ(paths.dashboard.listings, l.title || ''),
      })),
    ];
    return all.filter((i) => i.date).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, LIMIT);
  }, [bookings, reviews, payments, sellers, customers, listings]);

  return (
    <Card sx={{ height: 1 }}>
      <CardHeader title="Latest activity" subheader="Bookings, reviews, payments, sign-ups and listings" />
      <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />} sx={{ p: 1.5, pt: 2 }}>
        {items.length === 0 && <Typography sx={{ p: 1.5, color: 'text.secondary' }}>Nothing yet.</Typography>}
        {items.map((i) => (
          <ActivityItem key={i.key} item={i} />
        ))}
      </Stack>
    </Card>
  );
}

function ActivityItem({ item }) {
  return (
    <ListItemButton component={RouterLink} href={item.path} sx={{ borderRadius: 1, gap: 1.5, alignItems: 'flex-start', py: 1 }}>
      <Avatar sx={{ width: 36, height: 36, bgcolor: (t) => t.vars.palette[item.color].lighter, color: (t) => t.vars.palette[item.color].dark }}>
        <Iconify icon={item.icon} width={20} />
      </Avatar>
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography variant="subtitle2" sx={{ wordBreak: 'break-word' }}>{item.title}</Typography>
        <Typography variant="caption" component="div" sx={{ color: 'text.secondary', wordBreak: 'break-word' }}>{item.sub}</Typography>
      </Box>
      <Typography variant="caption" sx={{ color: 'text.disabled', whiteSpace: 'nowrap' }}>{ago(item.date)}</Typography>
    </ListItemButton>
  );
}

ActivityItem.propTypes = {
  item: PropTypes.shape({ path: PropTypes.string, color: PropTypes.string, icon: PropTypes.string, title: PropTypes.string, sub: PropTypes.string, date: PropTypes.string }),
};
