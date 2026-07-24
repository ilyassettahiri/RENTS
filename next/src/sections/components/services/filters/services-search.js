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
    const nonEmptySearchs = Object.keys(searchs).reduce((acc, key) => {
      if (searchs[key]) {
        acc[key] = searchs[key];
      }
      return acc;
    }, {});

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
        aria-label="Search"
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
    <Stack spacing={2.5} sx={{ pt: 2, pb: 4, px: 2.5 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {t('Filter Search') || 'Search'}
        </Typography>
        <IconButton onClick={mobileOpen.onFalse} size="small">
          <Iconify icon="mingcute:close-line" width={20} />
        </IconButton>
      </Stack>

      <SearchKeyword
        searchKeyword={searchs.searchKeyword}
        onChangeKeyword={handleChangeKeyword}
        keywordCategoryMap={keywordCategoryMap}
        mobileOpen={mobileOpen}
        placeholder={t('searchPlaceholder')}
        onSearch={onSearch}
        isMobile
      />

      <SearchCategories
        searchCategories={searchs.searchCategories}
        onChangeCategory={handleChangeCategory}
        categories={categories}
        placeholder={t('categoryPlaceholder')}
        icon="category"
        isMobile
      />

      <SearchCategories
        searchCategories={searchs.searchLocation}
        onChangeCategory={handleChangeLocation}
        categories={cities}
        placeholder={t('cityPlaceholder')}
        icon="location"
        isMobile
      />

      <Button
        size="large"
        variant="contained"
        color="primary"
        startIcon={<SearchIcon width={22} height={22} color="currentColor" />}
        onClick={onSubmit}
        fullWidth
        sx={{
          py: 1.5,
          mt: 2,
          borderRadius: '16px',
          fontWeight: 700,
          boxShadow: (th) => `0 8px 20px ${alpha(th.palette.primary.main, 0.3)}`,
        }}
      >
        {t('Search') || 'Search'}
      </Button>
    </Stack>
  );

  return (
    <>
      {renderDesktopSearch}

      {/* Mobile Search Bar Trigger */}
      <Box sx={{ mx: 2, display: { xs: 'block', md: 'none' } }}>
        <Button
          size="large"
          fullWidth
          color="inherit"
          variant="contained"
          startIcon={<SearchIcon width={20} height={20} color={theme.palette.text.secondary} />}
          onClick={mobileOpen.onTrue}
          aria-label="Searchphone"
          sx={{
            py: 1.5,
            px: 2.5,
            justifyContent: 'flex-start',
            borderRadius: '50px',
            bgcolor: (th) => alpha(th.palette.background.paper, 0.9),
            backdropFilter: 'blur(10px)',
            color: 'text.secondary',
            boxShadow: (th) => `0 8px 24px -4px ${alpha(th.palette.common.black, 0.1)}`,
            border: '1px solid',
            borderColor: (th) => alpha(th.palette.divider, 0.15),
            typography: 'body2',
            fontWeight: 500,
            ...sx,
          }}
        >
          {searchs.searchKeyword || t('searchPlaceholder') || 'Where to?'}
        </Button>
      </Box>

      {/* Mobile Drawer */}
      <Drawer
        anchor="bottom"
        open={mobileOpen.value}
        onClose={mobileOpen.onFalse}
        slotProps={{
          paper: {
            sx: {
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px',
              bgcolor: 'background.paper',
              maxHeight: '90vh',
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
