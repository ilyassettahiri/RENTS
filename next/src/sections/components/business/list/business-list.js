'use client';


import PropTypes from 'prop-types';
import { useState } from 'react';

import Stack from '@mui/material/Stack';
import Pagination, { paginationClasses } from '@mui/material/Pagination';

import BusinessItem from './business-item';
import BusinessItemSkeleton from './business-item-skeleton';

// ----------------------------------------------------------------------
const ITEMS_PER_PAGE = 32;

export default function BusinessList({ businesses, loading, favorites, onFavoriteToggle,

  pagination,
  onPageChange,

}) {


  const handlePageChange = (event, value) => {
    onPageChange(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };



  return (
    <>


      <Stack spacing={4}>
        {(loading ? [...Array(ITEMS_PER_PAGE)] : businesses).map((business, index) =>
          business ? (
            <BusinessItem key={business.id} business={business} favorites={favorites} onFavoriteToggle={onFavoriteToggle} />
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
          sx={{
            [`& .${paginationClasses.ul}`]: {
              justifyContent: 'center',
            },
            my: 10

          }}
        />
      )}
      <Stack sx={{my: 5,}}/>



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
