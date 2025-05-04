'use client';

import React, { useCallback, Fragment } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import InputLabel   from '@mui/material/InputLabel';
import Select       from '@mui/material/Select';
import MenuItem     from '@mui/material/MenuItem';

import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Collapse from '@mui/material/Collapse';
import Typography from '@mui/material/Typography';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import Radio from '@mui/material/Radio';
import FormControlLabel from '@mui/material/FormControlLabel';
import FilterPrice from 'src/sections/store/product/filters/filter-price';
import Scrollbar from 'src/components/scrollbar';
import Iconify from 'src/components/iconify';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import { useBoolean } from 'src/hooks/use-boolean';
import { useResponsive } from 'src/hooks/use-responsive';





export default function ProductFilters({ open, onClose, canReset, filters, options }) {
  const mdUp = useResponsive('up', 'md');

  const handleCategory = useCallback((value) => filters.setState({ category: value }), [filters]);
  const handleRating   = useCallback((value) => filters.setState({ rating: value }),    [filters]);
  const handleStart    = useCallback(e => {
    const start = Number(e.target.value);
    filters.setState({ priceRange: { start, end: filters.state.priceRange.end } });
  }, [filters]);
  const handleEnd      = useCallback(e => {
    const end = Number(e.target.value);
    filters.setState({ priceRange: { start: filters.state.priceRange.start, end } });
  }, [filters]);

  const renderers = {
    category: (
          <Block title="Category">
            <FormControl fullWidth size="small" sx={{ mt: 1 }}>
              <InputLabel id="filter-category-label">Category</InputLabel>
              <Select
                labelId="filter-category-label"
                value={filters.state.category}
                label="Category"
                onChange={(e) => handleCategory(e.target.value)}
              >
                {options.categories.map(({ value, label }) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Block>
    ),

    price: (
      <Block title="Price">
        <FilterPrice
          filterPrice={filters.state.priceRange}
          onChangeStartPrice={handleStart}
          onChangeEndPrice={handleEnd}
          sx={{ mt: 2 }}
        />
      </Block>
    ),
    ratings: (
      <Block title="Ratings">
        <Box display="flex" flexDirection="column">
          {options.ratings.map((r, i) => {
            const cutoff = 4 - i;
            return (
              <Box
                key={r}
                onClick={() => handleRating(r)}
                sx={{
                  mb: 1,
                  p: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  ...(filters.state.rating === r && { bgcolor: 'action.selected' }),
                }}
              >
                <Stack direction="row" spacing={0.5} sx={{ mr: 1 }}>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <StarFilledIcon
                      key={idx}
                      width={16}
                      color={idx < cutoff ? '#FFAB00' : '#ccc'}
                    />
                  ))}
                </Stack>
                &nbsp;Up
              </Box>
            );
          })}
        </Box>
      </Block>
    ),
  };

  const panels = (
    <Stack spacing={3} alignItems="flex-start" sx={{ width: { xs: 1, md: 280 } }}>
      {options.filters.map((key) => (
        <Fragment key={key}>
          {renderers[key]}
          <Divider sx={{ borderStyle: 'dashed' }} />
        </Fragment>
      ))}
    </Stack>
  );

  if (mdUp) return panels;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: 320 } }}
    >
      <Box display="flex" alignItems="center" sx={{ py: 2, px: 2 }}>
        <IconButton onClick={onClose}><Iconify icon="mingcute:close-line" /></IconButton>
        <IconButton onClick={filters.onResetState} sx={{ ml: 'auto' }}>
          <Badge color="error" variant="dot" invisible={!canReset}>
            <Iconify icon="solar:restart-bold" />
          </Badge>
        </IconButton>
      </Box>
      <Divider />
      <Scrollbar sx={{ px: 2.5, py: 3 }}>{panels}</Scrollbar>
    </Drawer>
  );
}

ProductFilters.propTypes = {
  open:      PropTypes.bool.isRequired,
  onClose:   PropTypes.func.isRequired,
  canReset:  PropTypes.bool.isRequired,
  filters:   PropTypes.shape({
    state: PropTypes.shape({
      category:   PropTypes.string.isRequired,
      priceRange: PropTypes.shape({ start: PropTypes.number, end: PropTypes.number }).isRequired,
      rating:     PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    }).isRequired,
    setState:     PropTypes.func.isRequired,
    onResetState: PropTypes.func.isRequired,
  }).isRequired,
  options: PropTypes.shape({
    filters:    PropTypes.arrayOf(PropTypes.string).isRequired,
    categories: PropTypes.arrayOf(
      PropTypes.shape({
        value: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
      })
    ).isRequired,
    ratings:    PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
};

function Block({ title, children }) {
  const open = useBoolean(true);
  return (
    <Stack sx={{ width: 1 }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        onClick={open.onToggle}
        sx={{ cursor: 'pointer' }}
      >
        <Typography variant="h6">{title}</Typography>
        <Iconify icon={open.value ? 'carbon:subtract' : 'carbon:add'} />
      </Stack>
      <Collapse in={open.value}>{children}</Collapse>
    </Stack>
  );
}

Block.propTypes = {
  title:    PropTypes.string.isRequired,
  children: PropTypes.node,
};
