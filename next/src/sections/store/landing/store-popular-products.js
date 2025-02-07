'use client';

import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';

import StoreItemBestSellers from '../product/item/store-item-best-sellers';

export default function StorePopularProducts({
  recentListingsCasablanca,
  recentListingsMarrakech,
  recentListingsTanger,
  recentListingsRabat,
  recentListingsFes,
  recentListingsAgadir,
  recentListingsMeknes,
  recentListingsOujda,
  recentListingsKenitra,
  recentListingsTetouan,
}) {
  const { t } = useTranslation();

  // Create a mapping of city names to listings
  const listingsMap = {
    Marrakech: recentListingsMarrakech,
    Casablanca: recentListingsCasablanca,
    Tanger: recentListingsTanger,
    Rabat: recentListingsRabat,
    Fes: recentListingsFes,
    Agadir: recentListingsAgadir,
    Meknes: recentListingsMeknes,
    Oujda: recentListingsOujda,
    Kenitra: recentListingsKenitra,
    Tetouan: recentListingsTetouan,
    Salé: [],
    Temara: [],
    Safi: [],
    Mohammedia: [],
    Ouarzazate: [],
    Errachidia: [],
    laayoune: [],
  };

  // Create an array of cities sorted by number of listings (highest first)
  const TABS = Object.entries(listingsMap)
    .sort(([, a], [, b]) => (b?.length || 0) - (a?.length || 0))
    .map(([city]) => city);

  // Set the first city as the default selected tab
  const [tab, setTab] = useState(TABS[0]);

  // When a city is clicked, update the current tab
  const handleCityClick = useCallback((city) => {
    setTab(city);
  }, []);

  // Get the listings for the selected city (default to an empty array if none)
  const currentListings = listingsMap[tab] || [];

  return (
    <Box sx={{ pb: { xs: 10, md: 8 }, mt: 5 }}>
      <Typography sx={{ typography: 'bodyh5', my:2 }}>
        {t('PopularCities')}
      </Typography>

      {/* Horizontal scroller for city names */}
      <Box
        sx={{
          display: 'flex',
          overflowX: 'auto',
          py: 1,
          mb: 5,
          // Hide the scrollbar on WebKit-based browsers
          '&::-webkit-scrollbar': { display: 'none' },
          // Optional: add smooth scrolling behavior
          scrollBehavior: 'smooth',
        }}
      >
        {TABS.map((city) => (
          <Box
            key={city}
            onClick={() => handleCityClick(city)}
            sx={{
              cursor: 'pointer',
              flexShrink: 0,
              px: 2,
              py: 1,
              mx: 3,
              borderBottom: tab === city ? '3px solid' : 'none',
              borderColor: tab === city ? 'text.primary' : 'transparent',
              color: tab === city ? 'text.primary' : 'text.primary',
              textAlign: 'center',
            }}
          >
            {city}
          </Box>
        ))}
      </Box>

      {/* Grid of best sellers for the selected city */}
      <Box
        gap={3}
        display="grid"
        gridTemplateColumns={{
          xs: 'repeat(1, 1fr)',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(4, 1fr)',
        }}
      >
        {currentListings.map((listing) => (
          <StoreItemBestSellers key={listing.id} product={listing.attributes} />
        ))}
      </Box>
    </Box>
  );
}

StorePopularProducts.propTypes = {
  recentListingsCasablanca: PropTypes.array,
  recentListingsMarrakech: PropTypes.array,
  recentListingsTanger: PropTypes.array,
  recentListingsRabat: PropTypes.array,
  recentListingsFes: PropTypes.array,
  recentListingsAgadir: PropTypes.array,
  recentListingsMeknes: PropTypes.array,
  recentListingsOujda: PropTypes.array,
  recentListingsKenitra: PropTypes.array,
  recentListingsTetouan: PropTypes.array,
};
