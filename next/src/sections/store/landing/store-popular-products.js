'use client';

import { useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import { alpha } from '@mui/material/styles';

import StoreItemBestSellers from '../product/item/store-item-best-sellers';

export default function StorePopularProducts({
  recentListingsMarrakech = [],
  recentListingsAgadir = [],
  recentListingsCasablanca = [],
  recentListingsTanger = [],
  recentListingsRabat = [],
  recentListingsTaghazout = [],
  recentListingsTamraght = [],
  recentListingsEssaouira = [],
  recentListingsOuarzazate = [],
  recentListingsImsouane = [],
}) {
  const { t } = useTranslation();

  // Create mapping of city names to listings
  const listingsMap = useMemo(
    () => ({
      Marrakech: recentListingsMarrakech,
      Agadir: recentListingsAgadir,
      Casablanca: recentListingsCasablanca,
      Tangier: recentListingsTanger,
      Rabat: recentListingsRabat,
      Taghazout: recentListingsTaghazout,
      Tamraght: recentListingsTamraght,
      Essaouira: recentListingsEssaouira,
      Ouarzazate: recentListingsOuarzazate,
      Imsouane: recentListingsImsouane,
    }),
    [
      recentListingsMarrakech,
      recentListingsAgadir,
      recentListingsCasablanca,
      recentListingsTanger,
      recentListingsRabat,
      recentListingsTaghazout,
      recentListingsTamraght,
      recentListingsEssaouira,
      recentListingsOuarzazate,
      recentListingsImsouane,
    ]
  );

  // Filter and sort cities that have listings (highest count first)
  const TABS = useMemo(
    () =>
      Object.entries(listingsMap)
        .filter(([, listings]) => listings && listings.length > 0)
        .sort(([, a], [, b]) => (b?.length || 0) - (a?.length || 0))
        .map(([city]) => city),
    [listingsMap]
  );

  const [tab, setTab] = useState(TABS[0] || 'Marrakech');

  const handleCityClick = useCallback((city) => {
    setTab(city);
  }, []);

  const currentListings = listingsMap[tab] || [];

  return (
    <Box sx={{ pb: { xs: 8, md: 10 }, mt: 6 }}>
      {/* Header Section */}
      <Stack spacing={1} sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          {t('PopularCities') || 'Explore Popular Cities'}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('Discover top rated vehicles and activities across Morocco') ||
            'Discover top rated vehicles and activities across Morocco'}
        </Typography>
      </Stack>

      {/* Horizontal Pill Scroller */}
      <Box
        sx={{
          display: 'flex',
          gap: 1.25,
          overflowX: 'auto',
          py: 1,
          mb: 4,
          scrollBehavior: 'smooth',
          '&::-webkit-scrollbar': { display: 'none' },
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
        }}
      >
        {TABS.map((city) => {
          const isSelected = tab === city;
          const count = listingsMap[city]?.length || 0;

          return (
            <ButtonBase
              key={city}
              onClick={() => handleCityClick(city)}
              sx={{
                flexShrink: 0,
                px: 2.25,
                py: 1,
                borderRadius: '24px',
                fontWeight: 700,
                fontSize: '0.875rem',
                transition: 'all 0.2s ease-in-out',
                bgcolor: (theme) =>
                  isSelected
                    ? 'primary.main'
                    : alpha(theme.palette.grey[500], 0.08),
                color: (theme) =>
                  isSelected ? 'common.white' : 'text.primary',
                boxShadow: (theme) =>
                  isSelected
                    ? `0 6px 16px ${alpha(theme.palette.primary.main, 0.3)}`
                    : 'none',
                '&:hover': {
                  bgcolor: (theme) =>
                    isSelected
                      ? 'primary.dark'
                      : alpha(theme.palette.primary.main, 0.12),
                  transform: 'translateY(-1px)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <span>{city}</span>
                <Box
                  sx={{
                    px: 0.8,
                    py: 0.1,
                    borderRadius: '10px',
                    fontSize: '0.725rem',
                    fontWeight: 700,
                    bgcolor: (theme) =>
                      isSelected
                        ? alpha(theme.palette.common.white, 0.25)
                        : alpha(theme.palette.text.primary, 0.08),
                    color: isSelected ? 'common.white' : 'text.secondary',
                  }}
                >
                  {count}
                </Box>
              </Stack>
            </ButtonBase>
          );
        })}
      </Box>

      {/* Product Cards Grid */}
      {currentListings.length > 0 ? (
        <Box
          sx={{
            display: 'grid',
            gap: 2.5,
            gridTemplateColumns: {
              xs: 'repeat(1, 1fr)',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
          }}
        >
          {currentListings.map((listing) => (
            <StoreItemBestSellers
              key={listing.id}
              product={listing.attributes || listing}
            />
          ))}
        </Box>
      ) : (
        /* Empty State */
        <Box
          sx={{
            p: 6,
            textAlign: 'center',
            borderRadius: 3,
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
            border: (theme) =>
              `1px dashed ${alpha(theme.palette.grey[500], 0.2)}`,
          }}
        >
          <Typography variant="subtitle1" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            {t('No listings available in this city right now.') ||
              'No listings available in this city right now.'}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

StorePopularProducts.propTypes = {
  recentListingsMarrakech: PropTypes.array,
  recentListingsAgadir: PropTypes.array,
  recentListingsCasablanca: PropTypes.array,
  recentListingsTanger: PropTypes.array,
  recentListingsRabat: PropTypes.array,
  recentListingsTaghazout: PropTypes.array,
  recentListingsTamraght: PropTypes.array,
  recentListingsEssaouira: PropTypes.array,
  recentListingsOuarzazate: PropTypes.array,
  recentListingsImsouane: PropTypes.array,
};
