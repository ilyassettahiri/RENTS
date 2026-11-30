'use client';

import PropTypes from 'prop-types';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState, useContext, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';

import { citySlug } from 'src/utils/listing-seo';

import { useTranslate } from 'src/locales/use-locales';
import { useSavedListingIds } from 'src/context/favorites';
import { AuthContext } from 'src/context/AuthContextProvider';

import Iconify from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';

import { ProductSort } from 'src/sections/home/product-sort';
import SidebarFilters from 'src/sections/store/product/filters/product-filters';

import ListingList from './list/listings-list';

// Filters + sort + list, same layout as the stores page and the rental category pages
// (home-view-category.js): sidebar on desktop, a "Filters" drawer on phones. Used on the
// Activities, Tours and Services pages (all of Morocco and per city).
// "Most saved" (default) is the API's own order (most saved by travellers, then newest), so it
// keeps the server pagination; any other sort or a filter loads every page and works on all of
// them (these sections are small: a few pages at most).

export const SORT_OPTIONS = [
  { value: 'popular', label: 'Most saved' },
  { value: 'rating', label: 'Top rated' },
  { value: 'priceAsc', label: 'Price: Low - High' },
  { value: 'priceDesc', label: 'Price: High - Low' },
  { value: 'newest', label: 'Newest' },
];

const RATING_CUTOFF = { up4Star: 4, up3Star: 3, up2Star: 2, up1Star: 1 };
const INITIAL = { priceRange: { start: 0, end: 0 }, rating: '', city: '', saved: false };

const num = (v) => Number(v) || 0;
const time = (v) => new Date(v || 0).getTime() || 0;
const by = (pick, dir = -1) => (a, b) => {
  if (pick(a) > pick(b)) return dir;
  if (pick(a) < pick(b)) return -dir;
  return 0;
};

export function applyListingFilters(items, state, sortBy, savedIds = []) {
  const { priceRange = { start: 0, end: 0 }, rating, city, saved } = state;
  let out = items.slice();

  if (city) out = out.filter((item) => citySlug(item.attributes?.city) === city);
  if (priceRange.start || priceRange.end) {
    out = out.filter((item) => {
      const price = num(item.attributes?.price);
      return (!priceRange.start || price >= priceRange.start) && (!priceRange.end || price <= priceRange.end);
    });
  }
  if (rating) out = out.filter((item) => num(item.attributes?.averageRating) >= (RATING_CUTOFF[rating] || 1));
  if (saved) out = out.filter((item) => savedIds.includes(String(item.id)));

  const a = (item) => item.attributes || {};
  const tie = by((item) => time(a(item).created_at));
  const sorters = {
    popular: (x, y) => by((item) => num(a(item).saves))(x, y) || tie(x, y),
    rating: (x, y) => by((item) => num(a(item).averageRating))(x, y) || by((item) => num(a(item).totalReviews))(x, y),
    priceAsc: by((item) => num(a(item).price), 1),
    priceDesc: by((item) => num(a(item).price)),
    newest: tie,
  };
  return out.sort(sorters[sortBy] || sorters.popular);
}

export default function FilteredListings({
  listings,
  pagination,
  loading,
  onPageChange,
  fetchPage,
  queryKey,
  showCity = false,
  emptyState = null,
}) {
  const { t } = useTranslate();
  const { isAuthenticated } = useContext(AuthContext);
  const savedIds = useSavedListingIds();
  const filters = useSetState(INITIAL);
  const drawer = useBoolean();
  const [sortBy, setSortBy] = useState('popular');

  const { state } = filters;
  const canReset = !!(state.rating || state.city || state.saved || state.priceRange.start || state.priceRange.end);
  const filtering = canReset || sortBy !== 'popular';
  const lastPage = pagination?.lastPage || 1;

  const { data: allPages } = useQuery({
    queryKey: [...queryKey, 'all-pages', lastPage],
    enabled: filtering && lastPage > 1,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const pages = await Promise.all(Array.from({ length: lastPage }, (_, i) => fetchPage(i + 1)));
      return pages.flatMap((page) => page?.data || []);
    },
  });
  const source = filtering && lastPage > 1 && allPages ? allPages : listings;

  const cities = useMemo(() => {
    const seen = new Map();
    source.forEach((item) => {
      const name = item.attributes?.city;
      if (name) seen.set(citySlug(name), String(name).replace(/\b\w/g, (c) => c.toUpperCase()));
    });
    return [...seen].map(([value, label]) => ({ value, label })).sort((x, y) => x.label.localeCompare(y.label));
  }, [source]);

  const items = useMemo(() => applyListingFilters(source, state, sortBy, savedIds), [source, state, sortBy, savedIds]);

  const options = {
    filters: [...(showCity && cities.length > 1 ? ['city'] : []), 'price', 'ratings', ...(isAuthenticated ? ['saved'] : [])],
    ratings: ['up4Star', 'up3Star', 'up2Star', 'up1Star'],
    cities,
  };

  const count = filtering ? items.length : pagination?.total ?? items.length;
  const handleSort = useCallback((value) => setSortBy(value), []);

  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 0, md: 4 }} sx={{ py: { xs: 3, md: 5 } }}>
      <Box sx={{ width: { xs: 1, md: 280 }, flexShrink: 0 }}>
        <SidebarFilters filters={filters} canReset={canReset} open={drawer.value} onClose={drawer.onFalse} options={options} />
      </Box>

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
          sx={{
            p: 1.5,
            mb: 3,
            borderRadius: '16px',
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
            border: '1px solid',
            borderColor: (theme) => alpha(theme.palette.grey[500], 0.12),
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
            <Button
              color="inherit"
              variant="outlined"
              startIcon={<Iconify icon="solar:filter-bold-duotone" width={18} />}
              onClick={drawer.onTrue}
              sx={{
                display: { md: 'none' },
                borderRadius: '10px',
                borderColor: (theme) => alpha(theme.palette.grey[500], 0.2),
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              {t('Filters')}
            </Button>
            <Typography variant="body2" sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'block' } }} noWrap>
              {t('{{count}} results', { count })}
            </Typography>
          </Stack>
          <ProductSort sort={sortBy} onSort={handleSort} sortOptions={SORT_OPTIONS} />
        </Stack>

        {!loading && canReset && items.length === 0 ? (
          <EmptyContent
            filled
            sx={{ py: 10 }}
            title={t('No results match these filters')}
            action={
              <Button variant="contained" onClick={filters.onResetState} sx={{ mt: 2, textTransform: 'none' }}>
                {t('Clear Filters')}
              </Button>
            }
          />
        ) : (
          <ListingList
            withSidebar
            tours={items}
            loading={loading}
            emptyState={emptyState}
            pagination={filtering && lastPage > 1 ? undefined : pagination}
            onPageChange={onPageChange}
          />
        )}
      </Box>
    </Stack>
  );
}

FilteredListings.propTypes = {
  listings: PropTypes.array.isRequired,
  pagination: PropTypes.shape({ lastPage: PropTypes.number, total: PropTypes.number }),
  loading: PropTypes.bool,
  onPageChange: PropTypes.func,
  fetchPage: PropTypes.func.isRequired,
  queryKey: PropTypes.array.isRequired,
  showCity: PropTypes.bool,
  emptyState: PropTypes.node,
};
