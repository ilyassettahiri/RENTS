'use client';

import PropTypes from 'prop-types';
import { useQuery } from '@tanstack/react-query';
import { useRef, useMemo, useState, useEffect, useContext, useCallback } from 'react';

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
const INITIAL = { priceRange: { start: 0, end: 0 }, rating: '', city: '', saved: false, category: 'all' };

// Category names shown in the "Category" filter (city pages list every kind of rental)
const CATEGORY_LABEL = {
  motorcycles: 'Motorcycles', scooters: 'Scooters', cars: 'Cars', surf: 'Surf', bicycles: 'Bicycles',
  boats: 'Boats', villas: 'Villas', apartments: 'Apartments', riads: 'Riads', caravans: 'Caravans',
  transportation: 'Transportation', 'airport-taxis': 'Airport Taxis', activities: 'Activities',
  tours: 'Tours', excursions: 'Excursions', services: 'Services',
};

// Filters and sort live in the page address (?sort=priceAsc&max=150&rating=4&city=agadir...), so
// the Back button after opening a listing brings them back and a filtered view can be shared.
// Written with history.replaceState (no Next.js navigation, no new history entry), read once on
// arrival; other parameters (searchKeyword) are kept.
const URL_KEYS = ['sort', 'min', 'max', 'rating', 'city', 'category', 'saved'];
const RATING_TO_URL = { up4Star: '4', up3Star: '3', up2Star: '2', up1Star: '1' };
const URL_TO_RATING = { 4: 'up4Star', 3: 'up3Star', 2: 'up2Star', 1: 'up1Star' };

function readUrl() {
  if (typeof window === 'undefined') return null;
  const q = new URLSearchParams(window.location.search);
  if (!URL_KEYS.some((key) => q.has(key))) return null;
  const sort = q.get('sort');
  return {
    sortBy: SORT_OPTIONS.some((o) => o.value === sort) ? sort : 'popular',
    state: {
      priceRange: { start: Math.max(0, Number(q.get('min')) || 0), end: Math.max(0, Number(q.get('max')) || 0) },
      rating: URL_TO_RATING[q.get('rating')] || '',
      city: q.get('city') || '',
      category: q.get('category') || 'all',
      saved: q.get('saved') === '1',
    },
  };
}

function writeUrl(state, sortBy) {
  if (typeof window === 'undefined') return;
  const q = new URLSearchParams(window.location.search);
  URL_KEYS.forEach((key) => q.delete(key));
  if (sortBy && sortBy !== 'popular') q.set('sort', sortBy);
  if (state.priceRange?.start) q.set('min', String(state.priceRange.start));
  if (state.priceRange?.end) q.set('max', String(state.priceRange.end));
  if (state.rating) q.set('rating', RATING_TO_URL[state.rating] || '');
  if (state.city) q.set('city', state.city);
  if (state.category && state.category !== 'all') q.set('category', state.category);
  if (state.saved) q.set('saved', '1');
  const search = q.toString();
  const url = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
  if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState(window.history.state, '', url);
  }
}

const num = (v) => Number(v) || 0;
const time = (v) => new Date(v || 0).getTime() || 0;
const by = (pick, dir = -1) => (a, b) => {
  if (pick(a) > pick(b)) return dir;
  if (pick(a) < pick(b)) return -dir;
  return 0;
};

export function applyListingFilters(items, state, sortBy, savedIds = []) {
  const { priceRange = { start: 0, end: 0 }, rating, city, saved, category = 'all' } = state;
  let out = items.slice();

  if (category && category !== 'all') out = out.filter((item) => item.attributes?.category === category);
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
  showCategory = false,
  cityOptions = null,
  categoryOptions = null,
  emptyState = null,
}) {
  const { t } = useTranslate();
  const { isAuthenticated } = useContext(AuthContext);
  const savedIds = useSavedListingIds();
  const filters = useSetState(INITIAL);
  const drawer = useBoolean();
  const [sortBy, setSortBy] = useState('popular');

  // Restore from the address once on arrival (server HTML uses the defaults), then keep it in sync
  const restored = useRef(false);
  useEffect(() => {
    const fromUrl = readUrl();
    if (fromUrl) {
      filters.setState(fromUrl.state);
      setSortBy(fromUrl.sortBy);
    }
    restored.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { state } = filters;

  useEffect(() => {
    if (restored.current) writeUrl(state, sortBy);
  }, [state, sortBy]);
  const canReset = !!(
    state.rating || state.city || state.saved || state.priceRange.start || state.priceRange.end || (state.category && state.category !== 'all')
  );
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

  const derivedCities = useMemo(() => {
    const seen = new Map();
    source.forEach((item) => {
      const name = item.attributes?.city;
      if (name) seen.set(citySlug(name), String(name).replace(/\b\w/g, (c) => c.toUpperCase()));
    });
    return [...seen].map(([value, label]) => ({ value, label })).sort((x, y) => x.label.localeCompare(y.label));
  }, [source]);
  // The page may know every city in advance (rental category pages); else the ones loaded
  const cities = cityOptions || derivedCities;

  // Categories: the ones the page knows exist (city pages), else those of the listings loaded.
  // Only the first page is loaded until a filter is on, so on /tamraght "Taxis d'aéroport" and
  // "Activités" were missing from the list until another filter had been picked.
  const categories = useMemo(
    () =>
      [...new Set([...(categoryOptions || []), ...source.map((item) => item.attributes?.category)].filter(Boolean))]
        .map((value) => ({ value, label: CATEGORY_LABEL[value] || value.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }))
        .sort((x, y) => x.label.localeCompare(y.label)),
    [source, categoryOptions]
  );

  const items = useMemo(() => applyListingFilters(source, state, sortBy, savedIds), [source, state, sortBy, savedIds]);

  const options = {
    filters: [
      ...(showCategory && categories.length > 1 ? ['category'] : []),
      ...(showCity && cities.length > 1 ? ['city'] : []),
      'price',
      'ratings',
      ...(isAuthenticated ? ['saved'] : []),
    ],
    ratings: ['up4Star', 'up3Star', 'up2Star', 'up1Star'],
    cities,
    categories,
  };

  const count = filtering ? items.length : pagination?.total ?? items.length;
  // Filters in use, shown on the phone "Filters" button (it looked the same with or without).
  const activeFilters = [
    state.rating,
    state.city,
    state.saved,
    state.priceRange.start || state.priceRange.end,
    state.category && state.category !== 'all',
  ].filter(Boolean).length;
  const resultLabel = count === 0 ? t('showResultsNone') : t('showResults', { count });
  const handleSort = useCallback((value) => setSortBy(value), []);

  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 0, md: 4 }} sx={{ py: { xs: 3, md: 5 } }}>
      <Box sx={{ width: { xs: 1, md: 280 }, flexShrink: 0 }}>
        <SidebarFilters filters={filters} canReset={canReset} open={drawer.value} onClose={drawer.onFalse} options={options} resultLabel={resultLabel} />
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
                borderColor: (theme) => (activeFilters ? theme.palette.text.primary : alpha(theme.palette.grey[500], 0.2)),
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              {t('Filters')}
              {activeFilters > 0 && ` (${activeFilters})`}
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
  // Category slugs with listings on this page (e.g. listedCategories.byCity[city])
  categoryOptions: PropTypes.arrayOf(PropTypes.string),
  listings: PropTypes.array.isRequired,
  pagination: PropTypes.shape({ lastPage: PropTypes.number, total: PropTypes.number }),
  loading: PropTypes.bool,
  onPageChange: PropTypes.func,
  fetchPage: PropTypes.func.isRequired,
  queryKey: PropTypes.array.isRequired,
  showCity: PropTypes.bool,
  showCategory: PropTypes.bool,
  cityOptions: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string, label: PropTypes.string })),
  emptyState: PropTypes.node,
};
