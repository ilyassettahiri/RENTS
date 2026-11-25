import useSWR from 'swr';
import { useMemo } from 'react';

import { paths } from 'src/routes/paths';

import { useDebounce } from 'src/hooks/use-debounce';

import { fetcher, endpoints } from 'src/utils/axios';

// Search the whole marketplace from the header search (⌘K): companies, sellers, customers,
// bookings (by number, name, email, phone or listing) and listings. Uses the admin list
// endpoints; nothing is loaded until 2 characters are typed. 5 results per group.

const LIMIT = 5;
const opts = { revalidateOnFocus: false, keepPreviousData: true };

function listUrl(path, q) {
  return q ? `${path}?${new URLSearchParams({ q }).toString()}` : null;
}

export function useMarketplaceSearch(query) {
  const debounced = useDebounce(query.trim(), 300);
  const q = debounced.length >= 2 ? debounced : '';

  const stores = useSWR(q ? endpoints.admin.stores : null, fetcher, opts);
  const sellers = useSWR(listUrl(endpoints.admin.sellers, q), fetcher, opts);
  const customers = useSWR(listUrl(endpoints.admin.customers, q), fetcher, opts);
  const bookings = useSWR(listUrl(endpoints.admin.bookings, q.replace(/^#/, '')), fetcher, opts);
  const listings = useSWR(listUrl(endpoints.admin.listings, q), fetcher, opts);

  const loading = Boolean(q) && [stores, sellers, customers, bookings, listings].some((r) => r.isLoading);

  const items = useMemo(() => {
    if (!q) return [];
    const lower = q.toLowerCase();
    const has = (...values) => values.some((v) => v && String(v).toLowerCase().includes(lower));
    const withQ = (path, value) => `${path}?${new URLSearchParams({ q: value }).toString()}`;

    const companies = (stores.data?.data || [])
      .filter((s) => has(s.attributes.name, s.attributes.email, s.attributes.phone, s.attributes.city, s.attributes.url, s.attributes.owner?.name, s.attributes.owner?.email))
      .slice(0, LIMIT)
      .map((s) => ({ group: 'Companies', title: s.attributes.name || 'Unnamed store', subtitle: [s.attributes.city, s.attributes.owner?.email].filter(Boolean).join(' · '), path: paths.dashboard.company(s.id) }));

    const sellerItems = (sellers.data?.data || []).slice(0, LIMIT).map((u) => ({
      group: 'Sellers',
      title: u.name || u.email,
      subtitle: [u.email, u.store?.name].filter(Boolean).join(' · '),
      path: u.store ? paths.dashboard.company(u.store.id) : withQ(paths.dashboard.sellers, u.email || u.name),
    }));

    const customerItems = (customers.data?.data || []).slice(0, LIMIT).map((u) => ({
      group: 'Customers',
      title: u.name || u.email,
      subtitle: [u.email, u.phone, `${u.bookings} bookings`].filter(Boolean).join(' · '),
      path: `${withQ(paths.dashboard.customers, u.email || u.name)}&open=${u.id}`,
    }));

    const bookingItems = (bookings.data?.data || []).slice(0, LIMIT).map((b) => ({
      group: 'Bookings',
      title: `#${b.id} · ${b.customer.name || 'Guest'}`,
      subtitle: [b.listing.title, b.store.name, b.status].filter(Boolean).join(' · '),
      path: withQ(paths.dashboard.bookings, b.id),
    }));

    const listingItems = (listings.data?.data || []).slice(0, LIMIT).map((l) => ({
      group: 'Listings',
      title: l.title || 'Untitled',
      subtitle: [l.store.name, l.category, l.city].filter(Boolean).join(' · '),
      path: withQ(paths.dashboard.listings, l.title || ''),
    }));

    return [...companies, ...bookingItems, ...customerItems, ...sellerItems, ...listingItems];
  }, [q, stores.data, sellers.data, customers.data, bookings.data, listings.data]);

  return { items, loading, active: Boolean(q) };
}
