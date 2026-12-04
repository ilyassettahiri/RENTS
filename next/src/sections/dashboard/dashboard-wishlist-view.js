'use client';

import dynamic from 'next/dynamic';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import CrudService from 'src/services/cruds-service';

import Iconify from 'src/components/iconify';

import ListingList from 'src/sections/components/listings/list/listings-list';
import BusinessList from 'src/sections/components/business/list/business-list';
import ListingsItemSkeleton from 'src/sections/components/listings/list/listings-item-skeleton';

const ServiceList = dynamic(
  () => import('src/sections/components/listings/list/listings-list'),
  {
    ssr: false,
    loading: () => (
      <Box
        sx={{
          columnGap: 3,
          display: 'grid',
          rowGap: { xs: 4, md: 6 },
          gridTemplateColumns: {
            xs: 'repeat(1, 1fr)',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)',
          },
        }}
      >
        {[...Array(8)].map((_, index) => (
          <ListingsItemSkeleton key={index} />
        ))}
      </Box>
    ),
  }
);

// ----------------------------------------------------------------------

const CATEGORIES = [
  'All categories',
  'Business',
  'Services',
  'Activities',
  'Apartments',
  'Boats',
  'Caravans',
  'Cars',
  'Motorcycles',
  'Tours',
  'Excursions',
  'Riads',
  'Scooters',
  'Surf',
  'Airport-Taxis',
  'Transportation',
  'Bicycles',
  'Villas',
];

export default function DashboardWishlistView() {
  const { t, i18n } = useTranslation();
  const [tab, setTab] = useState('All categories');

  const [favorites, setFavorites] = useState([]);
  const [favoritestore, setFavoritestore] = useState([]);

  const handleChangeTab = useCallback((_, newValue) => {
    setTab(newValue);
  }, []);

  // Fetch favorite listings using React Query
  const { data: favoriteListingsData, isLoading: isFavoritesLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: CrudService.getFavorites,
  });

  // Fetch favorite stores using React Query
  const { data: favoriteStoresData, isLoading: isStoresLoading } = useQuery({
    queryKey: ['favoriteStores'],
    queryFn: CrudService.getFavoritestore,
  });

  // Sync favorites state from query response
  useEffect(() => {
    if (favoriteListingsData?.favorites) {
      setFavorites(favoriteListingsData.favorites);
    }
  }, [favoriteListingsData]);

  useEffect(() => {
    if (favoriteStoresData?.favorites) {
      setFavoritestore(favoriteStoresData.favorites);
    }
  }, [favoriteStoresData]);

  // Memoized listings data, category counts, and tab filtering
  const { categoryCounts, filteredlistings, business } = useMemo(() => {
    const rawListings = favoriteListingsData?.data || [];
    const rawStores = favoriteStoresData?.data || [];

    const favoritelistingsData = rawListings.map((item) => ({
      type: item.type,
      id: item.id,
      attributes: {
        ...item.attributes,
      },
    }));

    // Calculate category counts dynamically
    const counts = favoritelistingsData.reduce((acc, listing) => {
      const category = listing.attributes?.category?.toLowerCase() || '';
      if (category) {
        acc[category] = (acc[category] || 0) + 1;
      }
      return acc;
    }, {});

    // Count for 'All categories' excludes services and jobs
    counts['all categories'] = favoritelistingsData.filter((listing) => {
      const cat = listing.attributes?.category?.toLowerCase();
      return cat !== 'services' && cat !== 'jobs';
    }).length;

    // Count for business stores
    counts.business = rawStores.length;
    // Filter listings according to active tab
    let filteredListingsByTab = [];
    const selectedTabLower = tab.toLowerCase();

    if (selectedTabLower === 'all categories') {
      filteredListingsByTab = favoritelistingsData.filter((listing) => {
        const cat = listing.attributes?.category?.toLowerCase();
        return cat !== 'services' && cat !== 'jobs';
      });
    } else if (selectedTabLower === 'jobs') {
      filteredListingsByTab = favoritelistingsData.filter(
        (listing) => listing.attributes?.category?.toLowerCase() === 'jobs'
      );
    } else if (selectedTabLower !== 'business') {
      filteredListingsByTab = favoritelistingsData.filter(
        (listing) => listing.attributes?.category?.toLowerCase() === selectedTabLower
      );
    }

    return {
      favoritelistings: favoritelistingsData,
      categoryCounts: counts,
      filteredlistings: filteredListingsByTab,
      business: rawStores,
    };
  }, [favoriteListingsData, favoriteStoresData, tab]);

  const handleFavoriteToggle = useCallback((id, isFavorite) => {
    setFavorites((prevFavorites) =>
      isFavorite ? [...prevFavorites, id] : prevFavorites.filter((favId) => favId !== id)
    );
  }, []);

  const renderContent = () => {
    if (tab === 'Services') {
      return (
        <ServiceList
          jobs={filteredlistings}
          loading={isFavoritesLoading}
          favorites={favorites}
          onFavoriteToggle={handleFavoriteToggle}
          columns={3}
        />
      );
    }

    if (tab === 'Business') {
      return (
        <BusinessList
          businesses={business}
          loading={isStoresLoading}
          favorites={favoritestore}
          onFavoriteToggle={handleFavoriteToggle}
        />
      );
    }

    return (
      <ListingList
        tours={filteredlistings}
        loading={isFavoritesLoading}
        favorites={favorites}
        onFavoriteToggle={handleFavoriteToggle}
        columns={3}
      />
    );
  };

  // No favourites at all: only an "All categories (0)" tab was shown, with nothing to explain it.
  const isEmpty =
    !isFavoritesLoading &&
    !isStoresLoading &&
    (favoriteListingsData?.data || []).length === 0 &&
    (favoriteStoresData?.data || []).length === 0;
  if (isEmpty) {
    const lang = i18n?.language?.startsWith('fr') ? 'fr' : 'en';
    return (
      <Box sx={{ pb: 5 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 3, fontWeight: 700 }}>
          {t('Wishlist')}
        </Typography>
        <Card
          elevation={0}
          sx={{
            py: { xs: 6, md: 8 },
            px: 3,
            textAlign: 'center',
            borderRadius: 3,
            border: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
          }}
        >
          <Iconify icon="solar:heart-bold-duotone" width={56} sx={{ color: 'error.main', mb: 2 }} />
          <Typography variant="h6" component="p" sx={{ mb: 1 }}>
            {t('No favourites yet')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 420, mx: 'auto', mb: 3 }}>
            {t('Tap the heart on a listing or a company to save it here and find it again later.')}
          </Typography>
          <Button component={RouterLink} href={`/${lang}`} variant="contained" size="large" sx={{ textTransform: 'none' }}>
            {t('Browse rentals')}
          </Button>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ pb: 5 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 3, fontWeight: 700 }}>
        {t('Wishlist')}
      </Typography>

      <Tabs
        value={tab}
        scrollButtons="auto"
        variant="scrollable"
        allowScrollButtonsMobile
        onChange={handleChangeTab}
        sx={{
          mb: 4,
          minHeight: 44,
          borderBottom: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.16)}`,
          '& .MuiTab-root': {
            minHeight: 44,
            fontWeight: 600,
            fontSize: '0.875rem',
            px: 1.5,
            mr: 1,
          },
        }}
      >
        {/* only the categories that have favourites: 18 tabs, most of them "(0)" and greyed out,
            buried the ones that matter */}
        {CATEGORIES.filter(
          (category) => category === 'All categories' || (categoryCounts[category.toLowerCase()] || 0) > 0
        ).map((category) => {
          const countKey = category.toLowerCase();
          const count = categoryCounts[countKey] || 0;

          return (
            <Tab
              key={category}
              value={category}
              label={`${t(category)} (${count})`}
              disabled={count === 0 && category !== 'All categories'}
            />
          );
        })}
      </Tabs>

      {renderContent()}
    </Box>
  );
}
