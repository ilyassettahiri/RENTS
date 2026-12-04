'use client';

import Chip from '@mui/material/Chip';
import PropTypes from 'prop-types';
import { alpha } from '@mui/material/styles';

import { FiltersBlock, FiltersResult } from 'src/components/filters-result';
import { useTranslate } from 'src/locales/use-locales';

// ----------------------------------------------------------------------

const chipStyle = {
  borderRadius: '8px',
  fontWeight: 600,
  fontSize: '0.75rem',
  height: 28,
  bgcolor: (theme) => alpha(theme.palette.grey[500], 0.1),
  border: '1px solid',
  borderColor: (theme) => alpha(theme.palette.grey[500], 0.16),
  '& .MuiChip-deleteIcon': {
    width: 14,
    height: 14,
    color: 'text.secondary',
    '&:hover': {
      color: 'text.primary',
    },
  },
};

export function ProductFiltersResult({ filters, totalResults, sx }) {
  const { t } = useTranslate();
  // Prices are filtered in MAD (product-filters.jsx); the chip said € on French pages, $ in English.
  const cur = 'MAD';
  // The companies list has no price filter (no priceRange in its state): reading .start crashed
  // the page as soon as a category or rating was picked.
  const priceRange = filters.state.priceRange || { start: 0, end: 0 };
  const ratingCutoff =
    { up4Star: 4, up3Star: 3, up2Star: 2, up1Star: 1 }[filters.state.rating] || filters.state.rating;

  const handleRemoveCategory = () => {
    filters.setState({ category: 'all' });
  };

  const handleRemovePrice = () => {
    filters.setState({ priceRange: { start: 0, end: 0 } });
  };

  const handleRemoveRating = () => {
    filters.setState({ rating: '' });
  };

  const priceLabel = (() => {
    const { start, end } = priceRange;
    if (start !== 0 && end !== 0) {
      return `${start} ${cur} - ${end} ${cur}`;
    }
    if (start !== 0) {
      return `> ${start} ${cur}`;
    }
    if (end !== 0) {
      return `< ${end} ${cur}`;
    }
    return '';
  })();

  return (
    <FiltersResult totalResults={totalResults} onReset={filters.onResetState} sx={sx}>
      <FiltersBlock
        label={t('Price:')}
        isShow={priceRange.start !== 0 || priceRange.end !== 0}
      >
        <Chip
          sx={chipStyle}
          label={priceLabel}
          onDelete={handleRemovePrice}
        />
      </FiltersBlock>

      <FiltersBlock label={t('Rating:')} isShow={!!filters.state.rating}>
        <Chip
          sx={chipStyle}
          label={`${ratingCutoff} ${t('& Up')}`}
          onDelete={handleRemoveRating}
        />
      </FiltersBlock>
    </FiltersResult>
  );
}

ProductFiltersResult.propTypes = {
  filters: PropTypes.shape({
    state: PropTypes.shape({
      category: PropTypes.string.isRequired,
      priceRange: PropTypes.shape({
        start: PropTypes.number,
        end: PropTypes.number,
      }),
      rating: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    }).isRequired,
    setState: PropTypes.func.isRequired,
    onResetState: PropTypes.func.isRequired,
  }).isRequired,
  totalResults: PropTypes.number.isRequired,
  sx: PropTypes.object,
};
