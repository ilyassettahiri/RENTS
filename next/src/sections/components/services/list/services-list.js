'use client';


import PropTypes from 'prop-types';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Pagination, { paginationClasses } from '@mui/material/Pagination';
import ListingsItemSkeleton from 'src/sections/components/listings/list/listings-item-skeleton';

import ServiceItem from './services-item';

const ITEMS_PER_PAGE = 16;

// ----------------------------------------------------------------------

export default function ServiceList({ jobs, loading, favorites, onFavoriteToggle,

  pagination,
  onPageChange,

  columns = 4 }) {


    const handlePageChange = (event, value) => {
      onPageChange(value);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };



  return (
    <>
      <Box
        sx={{
          columnGap: { xs: 3, md: 3 },
          display: 'grid',
          rowGap: { xs: 8, md: 8 },
          gridTemplateColumns: {
            xs: 'repeat(1, 1fr)',
            sm: 'repeat(2, 1fr)',
            md: `repeat(${columns}, 1fr)`,
          },
        }}
      >
        {(loading ? [...Array(ITEMS_PER_PAGE)] : jobs).map((job, index) =>
          job ? (

          <ServiceItem key={job.id} job={job} favorites={favorites} onFavoriteToggle={onFavoriteToggle}/>
          )
          : (

          <ListingsItemSkeleton key={index}  />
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

      <Box sx={{my: 10,}}/>


    </>
  );
}

ServiceList.propTypes = {
  jobs: PropTypes.array,
  loading: PropTypes.bool,
  favorites: PropTypes.array.isRequired,
  onFavoriteToggle: PropTypes.func.isRequired,
  columns: PropTypes.number, // New prop for columns

    pagination: PropTypes.shape({
      currentPage: PropTypes.number,
      lastPage: PropTypes.number,
      perPage: PropTypes.number,
      total: PropTypes.number,
    }),
    onPageChange: PropTypes.func.isRequired,
};
