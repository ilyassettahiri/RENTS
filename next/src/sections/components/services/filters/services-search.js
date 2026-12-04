'use client';

import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import { alpha, useTheme } from '@mui/material/styles';

import { useBoolean } from 'src/hooks/use-boolean';
import { trackEvent } from 'src/utils/analytics';
import { suggestionForTypedText } from 'src/utils/search-suggestions';
import SearchIcon from 'src/assets/icons/SearchIcon';
import Iconify from 'src/components/iconify';

import SearchKeyword from './search-keyword';
import SearchCategories from './search-categories';

// ----------------------------------------------------------------------

const defaultValues = {
  searchKeyword: '',
  searchCategories: '',
  searchLocation: '',
};

export default function ServiceSearch({
  onSearch,
  categories,
  keywordCategoryMap,
  initialKeyword = '',
  initialCategory = '',
  initialLocation = '',
  sx,
}) {
  const theme = useTheme();
  const mobileOpen = useBoolean();

  const [searchs, setSearchs] = useState({
    ...defaultValues,
    searchKeyword: initialKeyword,
    searchCategories: initialCategory,
    searchLocation: initialLocation,
  });

  const { t } = useTranslation();

  const handleChangeKeyword = useCallback(
    (newValue) => {
      const mappedCategory = keywordCategoryMap[newValue] || '';
      setSearchs((prev) => ({
        ...prev,
        searchKeyword: newValue,
        searchCategories: mappedCategory,
      }));
    },
    [keywordCategoryMap]
  );

  const handleChangeCategory = useCallback((newValue) => {
    setSearchs((prev) => ({ ...prev, searchCategories: newValue }));
  }, []);

  const handleChangeLocation = useCallback((newValue) => {
    setSearchs((prev) => ({ ...prev, searchLocation: newValue }));
  }, []);

  const onSubmit = () => {
    // Typed words that clearly mean one suggestion ("voiture", "planche de surf") search like
    // picking it, instead of looking the words up in the mostly English listing texts.
    const meant = !searchs.searchCategories
      ? suggestionForTypedText(searchs.searchKeyword, Object.keys(keywordCategoryMap || {}))
      : null;
    const toSearch = meant
      ? { ...searchs, searchKeyword: meant, searchCategories: keywordCategoryMap[meant] }
      : searchs;

    const nonEmptySearchs = Object.keys(toSearch).reduce((acc, key) => {
      if (toSearch[key]) {
        acc[key] = toSearch[key];
      }
      return acc;
    }, {});

    // What travellers look for (GA4 "search" event): shows demand, also for things not listed yet
    trackEvent('search', {
      search_term: String(searchs.searchKeyword || '').trim().slice(0, 100) || undefined,
      category: searchs.searchCategories || undefined,
      location: searchs.searchLocation || undefined,
    });
    onSearch(nonEmptySearchs);
    mobileOpen.onFalse();
  };

  const renderDesktopSearch = (
    <Box
      sx={{
        display: { xs: 'none', md: 'flex' },
        alignItems: 'center',
        p: 2,
        borderRadius: '50px',
        bgcolor: (th) => alpha(th.palette.background.paper, 0.85),
        backdropFilter: 'blur(16px)',
        border: '1px solid',
        borderColor: (th) => alpha(th.palette.common.white, 0.4),
        boxShadow: (th) => `0 12px 32px -4px ${alpha(th.palette.common.black, 0.12)}`,
        transition: theme.transitions.create(['box-shadow', 'background-color']),
        '&:hover': {
          bgcolor: (th) => alpha(th.palette.background.paper, 0.95),
          boxShadow: (th) => `0 16px 40px -4px ${alpha(th.palette.common.black, 0.16)}`,
        },
        ...sx,
      }}
    >
      <Box sx={{ flex: 1.5, minWidth: 0 }}>
        <SearchKeyword
          searchKeyword={searchs.searchKeyword}
          onChangeKeyword={handleChangeKeyword}
          keywordCategoryMap={keywordCategoryMap}
          mobileOpen={mobileOpen}
          placeholder={t('searchPlaceholder')}
          onSearch={onSearch}
          onSubmit={onSubmit}
        />
      </Box>

      <Divider orientation="vertical" flexItem sx={{ my: 1.5, mx: 0.5, opacity: 0.5 }} />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <SearchCategories
          searchCategories={searchs.searchCategories}
          onChangeCategory={handleChangeCategory}
          categories={categories}
          placeholder={t('categoryPlaceholder')}
          icon="category"
        />
      </Box>

      <Divider orientation="vertical" flexItem sx={{ my: 1.5, mx: 0.5, opacity: 0.5 }} />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <SearchCategories
          searchCategories={searchs.searchLocation}
          onChangeCategory={handleChangeLocation}
          categories={cities}
          placeholder={t('cityPlaceholder')}
          icon="location"
        />
      </Box>

      <IconButton
        color="primary"
        onClick={onSubmit}
        aria-label={t('Search')}
        sx={{
          ml: 1,
          width: 48,
          height: 48,
          borderRadius: '50%',
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          boxShadow: (th) => `0 6px 16px ${alpha(th.palette.primary.main, 0.35)}`,
          '&:hover': {
            bgcolor: 'primary.dark',
            transform: 'scale(1.02)',
          },
          transition: theme.transitions.create(['transform', 'background-color']),
        }}
      >
        <SearchIcon width={22} height={22} color="currentColor" />
      </IconButton>
    </Box>
  );

  const renderMobileContent = (
    <Stack spacing={2.5} sx={{ pt: 1.5, pb: 4, px: 2.5 }}>
      {/* Top Drag Handle */}
      <Box
        sx={{
          width: 40,
          height: 4,
          borderRadius: 2,
          bgcolor: 'text.disabled',
          opacity: 0.4,
          mx: 'auto',
          mb: 1,
        }}
      />



      {/* Field 1: Large Search Keyword */}
      <Stack spacing={0.75}>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, px: 0.5 }}>
          {/* Was t('Where to?') -> "Où allez-vous ?" above the field for WHAT you are looking for */}
          {t('What are you looking for?')}
        </Typography>
        <Box
          sx={{
            p: 1.5,
            borderRadius: '16px',
            bgcolor: (th) => alpha(th.palette.grey[500], 0.06),
            border: '1.5px solid',
            borderColor: (th) => alpha(th.palette.grey[500], 0.16),
            transition: 'border-color 0.2s ease',
            '&:focus-within': {
              borderColor: 'primary.main',
              bgcolor: 'background.paper',
            },
          }}
        >
          <SearchKeyword
            searchKeyword={searchs.searchKeyword}
            onChangeKeyword={handleChangeKeyword}
            keywordCategoryMap={keywordCategoryMap}
            mobileOpen={mobileOpen}
            placeholder={t('searchPlaceholder') || 'Search rentals, activities...'}
            onSearch={onSearch}
            onSubmit={onSubmit}
            autoFocus
          />
        </Box>
      </Stack>

      {/* Field 2: Category Selector */}
      <Stack spacing={0.75}>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, px: 0.5 }}>
          {t('Category') || 'CATEGORY'}
        </Typography>
        <Box
          sx={{
            p: 1.25,
            borderRadius: '16px',
            bgcolor: (th) => alpha(th.palette.grey[500], 0.06),
            border: '1.5px solid',
            borderColor: (th) => alpha(th.palette.grey[500], 0.16),
            '&:focus-within': {
              borderColor: 'primary.main',
              bgcolor: 'background.paper',
            },
          }}
        >
          <SearchCategories
            searchCategories={searchs.searchCategories}
            onChangeCategory={handleChangeCategory}
            categories={categories}
            placeholder={t('categoryPlaceholder') || 'All Categories'}
            icon="category"

          />
        </Box>
      </Stack>

      {/* Field 3: Location Selector */}
      <Stack spacing={0.75}>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, px: 0.5 }}>
          {t('Location') || 'LOCATION'}
        </Typography>
        <Box
          sx={{
            p: 1.25,
            borderRadius: '16px',
            bgcolor: (th) => alpha(th.palette.grey[500], 0.06),
            border: '1.5px solid',
            borderColor: (th) => alpha(th.palette.grey[500], 0.16),
            '&:focus-within': {
              borderColor: 'primary.main',
              bgcolor: 'background.paper',
            },
          }}
        >
          <SearchCategories
            searchCategories={searchs.searchLocation}
            onChangeCategory={handleChangeLocation}
            categories={cities}
            placeholder={t('cityPlaceholder') || 'Select City'}
            icon="location"

          />
        </Box>
      </Stack>

      {/* Action Button */}
      <Button
        size="large"
        variant="contained"
        color="primary"
        startIcon={<SearchIcon width={22} height={22} color="currentColor" />}
        onClick={onSubmit}
        fullWidth
        sx={{
          py: 4,
          mt: 2,
          borderRadius: '16px',
          fontWeight: 700,
          fontSize: '1rem',
          boxShadow: (th) => `0 8px 24px ${alpha(th.palette.primary.main, 0.35)}`,
          '&:active': {
            transform: 'scale(0.98)',
          },
        }}
      >
        {t('Search') || 'Search Now'}
      </Button>
    </Stack>
  );

  return (
    <>
      {renderDesktopSearch}

      {/* Mobile Search Bar Trigger Button */}
      <Box sx={{ mx: 2, display: { xs: 'block', md: 'none' } }}>
        <Button
          size="large"
          fullWidth
          color="inherit"
          variant="contained"
          startIcon={<SearchIcon width={20} height={20} color={theme.palette.text.secondary} />}
          onClick={mobileOpen.onTrue}
          sx={{
            py: 4,
            px: 2.5,
            justifyContent: 'flex-start',
            borderRadius: '50px',
            bgcolor: (th) => alpha(th.palette.background.paper, 0.95),
            backdropFilter: 'blur(10px)',
            color: 'text.secondary',
            boxShadow: (th) => `0 8px 24px -4px ${alpha(th.palette.common.black, 0.1)}`,
            border: '1px solid',
            borderColor: (th) => alpha(th.palette.divider, 0.2),
            typography: 'body1',
            fontWeight: 600,
            // The theme's hover for this button is dark grey, the same grey as its text: on hover,
            // and after a tap on phones (where hover stays), the bar went blank.
            '&:hover': { bgcolor: (th) => th.palette.background.paper },
            ...sx,
          }}
        >
          {searchs.searchKeyword || t('searchPlaceholder') || 'Where to?'}
        </Button>
      </Box>

      {/* Mobile Bottom Sheet Drawer */}
      <Drawer
        anchor="bottom"
        open={mobileOpen.value}
        onClose={mobileOpen.onFalse}
        slotProps={{
          paper: {
            sx: {
              borderTopLeftRadius: '28px',
              borderTopRightRadius: '28px',
              bgcolor: 'background.paper',
              maxHeight: '92vh',
              boxShadow: (th) => `0 -10px 40px ${alpha(th.palette.common.black, 0.2)}`,
            },
          },
        }}
      >
        {renderMobileContent}
      </Drawer>
    </>
  );
}

ServiceSearch.propTypes = {
  onSearch: PropTypes.func.isRequired,
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  sx: PropTypes.object,
  initialKeyword: PropTypes.string,
  initialCategory: PropTypes.string,
  initialLocation: PropTypes.string,
  keywordCategoryMap: PropTypes.object.isRequired,
};

const cities = [
  { value: 'marrakech', label: 'Marrakech' },
  { value: 'agadir', label: 'Agadir' },
  { value: 'casablanca', label: 'Casablanca' },
  { value: 'fes', label: 'Fes' },
  { value: 'tangier', label: 'Tangier' },
  { value: 'rabat', label: 'Rabat' },
  { value: 'taghazout', label: 'Taghazout' },
  { value: 'tamraght', label: 'Tamraght' },
  { value: 'tetouan', label: 'Tetouan' },
  { value: 'essaouira', label: 'Essaouira' },
  { value: 'chefchaouen', label: 'Chefchaouen' },
  { value: 'merzouga', label: 'Merzouga' },
  { value: 'ouarzazate', label: 'Ouarzazate' },
  { value: 'errachidia', label: 'Errachidia' },
  { value: 'dakhla', label: 'Dakhla' },
  { value: 'hoceima', label: 'Hoceima' },
  { value: 'imsouane', label: 'Imsouane' },
];
