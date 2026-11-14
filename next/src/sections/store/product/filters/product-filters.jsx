'use client';

import React, { useCallback, Fragment } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Collapse from '@mui/material/Collapse';
import Typography from '@mui/material/Typography';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';

import FilterPrice from 'src/sections/store/product/filters/filter-price';
import Scrollbar from 'src/components/scrollbar';
import Iconify from 'src/components/iconify';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import { useBoolean } from 'src/hooks/use-boolean';
import { useResponsive } from 'src/hooks/use-responsive';
import { useTranslate } from 'src/locales/use-locales';

// ----------------------------------------------------------------------

export default function ProductFilters({ open, onClose, canReset, filters, options }) {
  const { t } = useTranslate();

  const mdUp = useResponsive('up', 'md');

  const handleCategory = useCallback((value) => filters.setState({ category: value }), [filters]);
  const handleRating = useCallback((value) => filters.setState({ rating: value }), [filters]);

  const handleStart = useCallback(
    (e) => {
      const start = Number(e.target.value);
      filters.setState({ priceRange: { start, end: filters.state.priceRange.end } });
    },
    [filters]
  );

  const handleEnd = useCallback(
    (e) => {
      const end = Number(e.target.value);
      filters.setState({ priceRange: { start: filters.state.priceRange.start, end } });
    },
    [filters]
  );

  const renderers = {
    category: (
      <Block title={t('Category')} icon="solar:folder-open-bold-duotone">
        <FormControl fullWidth size="small" sx={{ mt: 1.5 }}>
          <Select
            value={filters.state.category}
            onChange={(e) => handleCategory(e.target.value)}
            displayEmpty
            sx={{
              borderRadius: '10px',
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
              fontSize: '0.875rem',
              fontWeight: 500,
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: (theme) => alpha(theme.palette.grey[500], 0.2),
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'text.primary',
              },
            }}
          >
            <MenuItem value="all" sx={{ typography: 'body2' }}>
              {t('All Categories')}
            </MenuItem>
            {options.categories.map(({ value, label }) => (
              <MenuItem key={value} value={value} sx={{ typography: 'body2' }}>
                {label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Block>
    ),

    price: (
      <Block title={t('Price Range')} icon="solar:tag-price-bold-duotone">
        <FilterPrice
          filterPrice={filters.state.priceRange}
          onChangeStartPrice={handleStart}
          onChangeEndPrice={handleEnd}
          sx={{ mt: 1.5 }}
        />
      </Block>
    ),

    ratings: (
      <Block title={t('Customer Ratings')} icon="solar:star-bold-duotone">
        <Stack spacing={0.75} sx={{ mt: 1.5 }}>
          {options.ratings.map((r, i) => {
            const cutoff = 4 - i;
            const isSelected = filters.state.rating === r;

            return (
              <Stack
                key={r}
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                onClick={() => handleRating(isSelected ? '' : r)}
                sx={{
                  py: 0.8,
                  px: 1.25,
                  borderRadius: '10px',
                  cursor: 'pointer',
                  border: '1px solid',
                  borderColor: isSelected
                    ? 'primary.main'
                    : 'transparent',
                  bgcolor: isSelected
                    ? (theme) => alpha(theme.palette.primary.main, 0.08)
                    : 'transparent',
                  transition: 'all 0.15s ease-in-out',
                  '&:hover': {
                    bgcolor: (theme) =>
                      isSelected
                        ? alpha(theme.palette.primary.main, 0.12)
                        : alpha(theme.palette.grey[500], 0.06),
                  },
                }}
              >
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <Stack direction="row" spacing={0.3}>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <StarFilledIcon
                        key={idx}
                        width={15}
                        color={idx < cutoff ? '#FFAB00' : '#E2E8F0'}
                      />
                    ))}
                  </Stack>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: isSelected ? 700 : 500,
                      color: isSelected ? 'primary.main' : 'text.primary',
                    }}
                  >
                    & Up
                  </Typography>
                </Stack>

                {isSelected && (
                  <Iconify
                    icon="solar:check-circle-bold"
                    width={16}
                    sx={{ color: 'primary.main' }}
                  />
                )}
              </Stack>
            );
          })}
        </Stack>
      </Block>
    ),
  };

  const panels = (
    <Stack spacing={2} sx={{ width: { xs: 1, md: 280 } }}>
      {options.filters.map((key) => (
        <Fragment key={key}>{renderers[key]}</Fragment>
      ))}

      {canReset && (
        <Button
          fullWidth
          color="error"
          variant="soft"
          startIcon={<Iconify icon="solar:restart-bold" />}
          onClick={filters.onResetState}
          sx={{
            py: 1,
            borderRadius: '10px',
            fontWeight: 600,
            fontSize: '0.8125rem',
          }}
        >
          {t('Reset All Filters')}
        </Button>
      )}
    </Stack>
  );

  if (mdUp) return panels;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 320,
          borderRadius: '16px 0 0 16px',
        },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ py: 2, px: 2.5 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {t('Filters')}
        </Typography>

        <Stack direction="row" alignItems="center" spacing={1}>
          <Tooltip title={t('Reset filters')}>
            <IconButton
              onClick={filters.onResetState}
              size="small"
              sx={{
                bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
              }}
            >
              <Badge color="error" variant="dot" invisible={!canReset}>
                <Iconify icon="solar:restart-bold" width={18} />
              </Badge>
            </IconButton>
          </Tooltip>

          <IconButton onClick={onClose} size="small">
            <Iconify icon="solar:close-circle-bold" width={22} />
          </IconButton>
        </Stack>
      </Stack>

      <Scrollbar sx={{ px: 2.5, pb: 3 }}>{panels}</Scrollbar>
    </Drawer>
  );
}

ProductFilters.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  canReset: PropTypes.bool.isRequired,
  filters: PropTypes.shape({
    state: PropTypes.shape({
      category: PropTypes.string.isRequired,
      priceRange: PropTypes.shape({ start: PropTypes.number, end: PropTypes.number }).isRequired,
      rating: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    }).isRequired,
    setState: PropTypes.func.isRequired,
    onResetState: PropTypes.func.isRequired,
  }).isRequired,
  options: PropTypes.shape({
    filters: PropTypes.arrayOf(PropTypes.string).isRequired,
    categories: PropTypes.arrayOf(
      PropTypes.shape({
        value: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
      })
    ).isRequired,
    ratings: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
};

function Block({ title, icon, children }) {
  const open = useBoolean(true);

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: '14px',
        border: '1px solid',
        borderColor: (theme) => alpha(theme.palette.grey[500], 0.16),
        bgcolor: 'background.paper',
        boxShadow: (theme) => `0 2px 8px -2px ${alpha(theme.palette.common.black, 0.04)}`,
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        onClick={open.onToggle}
        sx={{ cursor: 'pointer', userSelect: 'none' }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          {icon && <Iconify icon={icon} width={18} sx={{ color: 'text.secondary' }} />}
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
        </Stack>

        <Iconify
          icon={open.value ? 'solar:alt-arrow-up-bold' : 'solar:alt-arrow-down-bold'}
          width={16}
          sx={{ color: 'text.disabled' }}
        />
      </Stack>

      <Collapse in={open.value}>{children}</Collapse>
    </Box>
  );
}

Block.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.string,
  children: PropTypes.node,
};
