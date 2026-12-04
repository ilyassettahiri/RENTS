'use client';

import { useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useSetState } from 'src/hooks/use-set-state';
import { orderBy } from 'src/utils/helper';
import { alpha } from '@mui/material/styles';

import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useBoolean } from 'src/hooks/use-boolean';
import { useQuery } from '@tanstack/react-query';

import CrudService from 'src/services/cruds-service';
import Iconify from 'src/components/iconify';
import { ProductSort } from 'src/sections/home/product-sort';

import {
  categoryFilterOptions,
  defaultState,
} from 'src/sections/business-list/storeFilters';

import ProductFilters from 'src/sections/store/product/filters/product-filters';
import { ProductFiltersResult } from 'src/sections/home/product-filters-result';
import { EmptyContent } from 'src/components/empty-content';

import StoreList from 'src/sections/store/product/list/store-list';
import StoreHeroSkeleton from 'src/sections/store/landing/store-hero-skeleton';
import { useTranslate } from 'src/locales/use-locales';

import { ReportLink } from 'src/sections/components/report/report-dialog';

import StoreHero from './landing/store-hero';

// ----------------------------------------------------------------------

const VIEW_OPTIONS = [
  { value: 'grid', icon: <Iconify icon="solar:widget-4-bold-duotone" width={20} /> },
  { value: 'list', icon: <Iconify icon="solar:list-bold-duotone" width={20} /> },
];

const PRODUCT_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'featured', label: 'Featured' },
  { value: 'priceDesc', label: 'Price: High - Low' },
  { value: 'priceAsc', label: 'Price: Low - High' },
];

export default function StoreView({ params, storeData: serverStoreData }) {
  const { t } = useTranslate();

  const mobileOpen = useBoolean();
  const { url } = params;
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('newest');

  const storeKey = 'detail';
  const filters = useSetState(defaultState[storeKey]);
  const opts = categoryFilterOptions[storeKey];

  const { data: storeData, isLoading: isStoreLoading, error: storeError } = useQuery({
    queryKey: ['store', url],
    queryFn: () => CrudService.getStore(url),
    // The page already fetched the store on the server. Show it right away, so the hero and the
    // listings are in the server HTML (before, Google saw only loading skeletons). The browser
    // still reloads fresh data on mount, with the visitor's login for favourites.
    placeholderData: serverStoreData,
    onError: (error) => {
      console.error('Failed to fetch store data:', error);
    },
  });

  const extractedListings = useMemo(
    () => storeData?.data?.attributes?.listings || [],
    [storeData]
  );

  const memoizedStoreData = useMemo(() => {
    const listings = storeData?.data?.attributes?.listings || [];
    return {
      listings,
      storeLoading: isStoreLoading,
      storeError,
      storeEmpty: !isStoreLoading && !listings.length,
    };
  }, [storeData, isStoreLoading, storeError]);

  const handleChangeViewMode = useCallback((event, newAlignment) => {
    if (newAlignment !== null) {
      setViewMode(newAlignment);
    }
  }, []);

  // Categories present in this store, so the filter only offers those.
  const availableCategories = useMemo(
    () => [...new Set(extractedListings.map((item) => item.attributes?.category).filter(Boolean))],
    [extractedListings]
  );

  // Cards show MAD first ("100 MAD ≈ 9 €"), so the price filter is in MAD too. It still compared
  // prices x 0.1 (the old USD/EUR display): "max 150" kept listings up to 1,500 MAD.
  const dataFiltered = applyFilter({ inputData: extractedListings, filters, sortBy });

  // One-tap category chips above the listings (stores mix cars, scooters, surf, storage...;
  // the category filter was hidden in the Filters drawer on phones). Only when there is a choice.
  const categoryChips = useMemo(() => {
    if (availableCategories.length < 2) return [];
    const counts = extractedListings.reduce((acc, item) => {
      const cat = item.attributes?.category;
      if (cat) acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});
    return opts.categories
      .filter(({ value }) => value === 'all' || counts[value])
      .map(({ value, label }) => ({
        value,
        label: value === 'all' ? t('All') : t(label),
        count: value === 'all' ? extractedListings.length : counts[value],
      }));
  }, [availableCategories, extractedListings, opts.categories, t]);

  const canReset =
    filters.state.rating !== '' ||
    filters.state.category !== 'all' ||
    filters.state.priceRange.start !== 0 ||
    filters.state.priceRange.end !== 0;

  const notFound = !dataFiltered.length && canReset;
  // Phone filter panel: active filters on the "Filters" button, live count on its bottom button
  const activeFilters = [
    filters.state.rating !== '',
    filters.state.category !== 'all',
    filters.state.priceRange.start !== 0 || filters.state.priceRange.end !== 0,
  ].filter(Boolean).length;
  // No button for a shop without listings ("no offers with these filters" with no filter on)
  let resultLabel;
  if (dataFiltered.length) resultLabel = t('showResults', { count: dataFiltered.length });
  else if (canReset) resultLabel = t('showResultsNone');

  const handleSortBy = useCallback((newValue) => {
    setSortBy(newValue);
  }, []);

  return (
    <>
      {memoizedStoreData.storeLoading ? (
        <StoreHeroSkeleton />
      ) : (
        <StoreHero StoreData={storeData?.data} />
      )}

      <Container
        maxWidth={false}
        sx={{
          paddingLeft: {xs: '8px', lg: '50px' },
          paddingRight: {xs: '8px', lg: '50px' },
          // Phones: less space under the store card (the listings started ~120px below it).
          my: { xs: 3, md: 7 },
        }}
      >
        {/* On phones the filters open in a drawer, so the sidebar slot is empty: no gap for it. */}
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 0, md: 4 }}>
          {/* Filters Sidebar */}
          <Box sx={{ width: { xs: 1, md: 280 }, flexShrink: 0 }}>
            <ProductFilters
              filters={filters}
              canReset={canReset}
              open={mobileOpen.value}
              onClose={mobileOpen.onFalse}
              options={opts}
              availableCategories={availableCategories}
              resultLabel={resultLabel}
            />
          </Box>

          {/* Main Listings Content */}
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            {/* Top Bar: View Mode, Filter Toggle (Mobile) & Sort */}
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
              <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 1.5 }} sx={{ flexShrink: 0 }}>
                <Button
                  color="inherit"
                  variant="outlined"
                  startIcon={<Iconify icon="solar:filter-bold-duotone" width={18} />}
                  onClick={mobileOpen.onTrue}
                  sx={{
                    display: { md: 'none' },
                    borderRadius: '10px',
                    borderColor: (theme) => (activeFilters ? theme.palette.text.primary : alpha(theme.palette.grey[500], 0.2)),
                    fontWeight: 600,
                  }}
                >
                  {t('Filters')}
                  {activeFilters > 0 && ` (${activeFilters})`}
                </Button>

                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={viewMode}
                  onChange={handleChangeViewMode}
                  sx={{
                    p: 0.5,
                    bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
                    borderRadius: '10px',
                    border: 'none',
                    '& .MuiToggleButton-root': {
                      border: 'none',
                      borderRadius: '8px',
                      px: { xs: 0.75, sm: 1.25 },
                      py: 0.5,
                      color: 'text.secondary',
                      '&.Mui-selected': {
                        bgcolor: 'background.paper',
                        color: 'primary.main',
                        boxShadow: (theme) =>
                          `0 2px 8px -1px ${alpha(theme.palette.common.black, 0.1)}`,
                      },
                    },
                  }}
                >
                  {VIEW_OPTIONS.map((option) => (
                    <ToggleButton key={option.value} value={option.value} aria-label={t(option.value === 'grid' ? 'Grid view' : 'List view')}>
                      {option.icon}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Stack>

              <ProductSort
                sort={sortBy}
                onSort={handleSortBy}
                sortOptions={PRODUCT_SORT_OPTIONS}
              />
            </Stack>

            {/* Filter Results Summary */}
            {canReset && (
              <Box sx={{ mb: 3 }}>
                <ProductFiltersResult filters={filters} totalResults={dataFiltered.length} />
              </Box>
            )}

            {/* Empty State */}
            {!memoizedStoreData.storeLoading && (notFound || memoizedStoreData.storeEmpty) && (
              <EmptyContent
                filled
                title={t('No listings found')}
                description={t('Try resetting your filters or adjusting your search criteria.')}
                sx={{ py: 10, my: 3 }}
              />
            )}

            {/* Listings Grid/List */}
            {categoryChips.length > 0 && (
              <Stack
                direction="row"
                spacing={1}
                sx={{ mb: 3, overflowX: 'auto', pb: 0.5, '&::-webkit-scrollbar': { display: 'none' } }}
              >
                {categoryChips.map((chip) => {
                  const selected = filters.state.category === chip.value;
                  return (
                    <Chip
                      key={chip.value}
                      label={`${chip.label} (${chip.count})`}
                      onClick={() => filters.setState({ category: chip.value })}
                      color={selected ? 'primary' : 'default'}
                      variant={selected ? 'filled' : 'outlined'}
                      aria-pressed={selected}
                      sx={{ flexShrink: 0, fontWeight: 600 }}
                    />
                  );
                })}
              </Stack>
            )}

            <StoreList
              // back to page 1 when the category changes
              key={filters.state.category}
              loading={memoizedStoreData.storeLoading}
              viewMode={viewMode}
              products={dataFiltered}
            />
          </Box>
        </Stack>

        {storeData?.data?.id && (
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <ReportLink
              target={{ store_id: storeData.data.id }}
              source="store"
              title={storeData?.data?.attributes?.name}
              label={t('reportCompany')}
            />
          </Box>
        )}
      </Container>
    </>
  );
}

StoreView.propTypes = {
  storeData: PropTypes.object,
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
};

function applyFilter({ inputData, filters, sortBy }) {
  const { category, priceRange = { start: 0, end: 0 }, rating = '' } = filters.state;

  const min = priceRange.start;
  const max = priceRange.end;

  let filtered = [...inputData];

  // Sorting
  if (sortBy === 'featured') {
    filtered = orderBy(filtered, ['totalSold'], ['desc']);
  }
  if (sortBy === 'newest') {
    filtered = orderBy(filtered, [(item) => new Date(item.attributes.created_at)], ['desc']);
  }
  if (sortBy === 'priceDesc') {
    filtered = orderBy(filtered, [(item) => Number(item.attributes.price)], ['desc']);
  }
  if (sortBy === 'priceAsc') {
    filtered = orderBy(filtered, [(item) => Number(item.attributes.price)], ['asc']);
  }

  // Category Filter
  // (read product.category, which does not exist: choosing a category hid every listing)
  if (category !== 'all') {
    filtered = filtered.filter((product) => product.attributes?.category === category);
  }

  // Price Filter
  if (min !== 0 || max !== 0) {
    filtered = filtered.filter((product) => {
      // In MAD, like the cards and the filter fields.
      const price = Number(product.attributes.price);
      return (min === 0 || price >= min) && (max === 0 || price <= max);
    });
  }

  // Rating Filter
  if (rating) {
    filtered = filtered.filter((product) => {
      const convertRating = (value) => {
        if (value === 'up4Star') return 4;
        if (value === 'up3Star') return 3;
        if (value === 'up2Star') return 2;
        return 1;
      };
      // (read product.totalRatings, which does not exist: choosing a rating hid every listing)
      return Number(product.attributes?.averageRating || 0) >= convertRating(rating);
    });
  }

  return filtered;
}
