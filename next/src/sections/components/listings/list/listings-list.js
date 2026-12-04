'use client';


import PropTypes from 'prop-types';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Pagination, { paginationClasses } from '@mui/material/Pagination';
import ListingItem from 'src/sections/components/listings/list/listing-item';
import ListingsItemSkeleton from 'src/sections/components/listings/list/listings-item-skeleton';

const ITEMS_PER_PAGE = 16;

export default function ListingList({ tours, loading,


  pagination,
  onPageChange,
  columns = 4,
  // Next to a filter sidebar (category, city, activities... pages): 1, 2, then at most 3 columns
  withSidebar = false,
  // Home page rows: no 160px space under the grid (the page spaces its sections itself)
  compact = false,
  // Optional message when the list is empty (pages without their own empty state).
  emptyState = null }) {




   const handlePageChange = (event, value) => {
    onPageChange(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };



  if (!loading && emptyState && (!tours || tours.length === 0)) {
    return emptyState;
  }

  return (
    <>
      <Box
        sx={{
          columnGap: { xs: 3, md: 3 },
          display: 'grid',
          // 32px between cards on phones (64px left a screen-high gap every card or so)
          rowGap: { xs: 4, md: 8 },
          gridTemplateColumns: withSidebar
            ? // max 3 per row, also on very wide screens (4 made the cards and photos too small)
              { xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }
            : {
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(2, 1fr)',
                md: `repeat(${columns}, 1fr)`,
              },
        }}
      >
        {(loading ? [...Array(withSidebar ? 12 : ITEMS_PER_PAGE)] : tours).map((tour, index) =>
          tour ? (
            <ListingItem
              key={tour.id}
              tour={tour}

            />
          ) : (
            <ListingsItemSkeleton key={index} />
          )
        )}
      </Box>


      {pagination && pagination.lastPage > 1 && (
        <Pagination
          count={pagination.lastPage}
          page={pagination.currentPage}
          onChange={handlePageChange}
          color="primary"
          sx={{
            [`& .${paginationClasses.ul}`]: {
              justifyContent: 'center',
            },
            my: 10

          }}
        />
      )}
      {!compact && <Box sx={{ my: 10 }} />}


    </>
  );
}

ListingList.propTypes = {
  tours: PropTypes.array.isRequired,
  loading: PropTypes.bool,

  pagination: PropTypes.shape({
    currentPage: PropTypes.number,
    lastPage: PropTypes.number,
    perPage: PropTypes.number,
    total: PropTypes.number,
  }),
  onPageChange: PropTypes.func.isRequired,
  emptyState: PropTypes.node,

  columns: PropTypes.number,
  withSidebar: PropTypes.bool,
  compact: PropTypes.bool,
};
