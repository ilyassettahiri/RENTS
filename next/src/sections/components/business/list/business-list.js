'use client';

import PropTypes from 'prop-types';

import Stack from '@mui/material/Stack';
import Pagination, { paginationClasses } from '@mui/material/Pagination';
import { alpha, useTheme } from '@mui/material/styles';

import BusinessItem from './business-item';
import BusinessItemSkeleton from './business-item-skeleton';

const ITEMS_PER_PAGE = 32;

export default function BusinessList({
  businesses,
  loading,
  favorites,
  onFavoriteToggle,
  pagination,
  onPageChange,
}) {
  const theme = useTheme();

  const handlePageChange = (_, value) => {
    onPageChange(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Stack spacing={3}>
        {(loading ? [...Array(ITEMS_PER_PAGE)] : businesses).map((business, index) =>
          business ? (
            <BusinessItem
              key={business.id}
              business={business}
              favorites={favorites}
            />
          ) : (
            <BusinessItemSkeleton key={index} />
          )
        )}
      </Stack>

      {pagination && pagination.lastPage > 1 && (
        <Pagination
          count={pagination.lastPage}
          page={pagination.currentPage}
          onChange={handlePageChange}
          color="primary"
          shape="rounded"
          sx={{
            my: 6,
            [`& .${paginationClasses.ul}`]: {
              justifyContent: 'center',
            },
            '& .MuiPaginationItem-root': {
              fontWeight: 700,
              borderRadius: 1.5,
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'common.white',
                boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.24)}`,
              },
            },
          }}
        />
      )}
    </>
  );
}

BusinessList.propTypes = {
  businesses: PropTypes.array,
  loading: PropTypes.bool,
  favorites: PropTypes.array.isRequired,
  onFavoriteToggle: PropTypes.func.isRequired,
  pagination: PropTypes.shape({
    currentPage: PropTypes.number,
    lastPage: PropTypes.number,
    perPage: PropTypes.number,
    total: PropTypes.number,
  }),
  onPageChange: PropTypes.func.isRequired,
};
