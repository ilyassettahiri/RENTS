'use client';


import PropTypes from 'prop-types';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Pagination, { paginationClasses } from '@mui/material/Pagination';
import JobItem from './job-item';
import ServiceItemSkeleton from './services-item-skeleton';

// ----------------------------------------------------------------------

export default function JobList({ jobs, loading, favorites, onFavoriteToggle, columns = 4 }) {
  const [page, setPage] = useState(1);
  const itemsPerPage = 32;

  const handleChangePage = (event, value) => {
    setPage(value);
  };

  const paginatedJobs = jobs.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const totalPages = Math.ceil(jobs.length / itemsPerPage);

  return (
    <>
      <Box
        sx={{
          columnGap: 4,
          display: 'grid',
          rowGap: { xs: 4, md: 5 },
          gridTemplateColumns: {
            xs: 'repeat(1, 1fr)',
            sm: 'repeat(2, 1fr)',
            md: `repeat(${columns}, 1fr)`,
          },
        }}
      >
        {(loading ? [...Array(itemsPerPage)] : paginatedJobs).map((job, index) =>
          job ? (

          <JobItem key={job.id} job={job} favorites={favorites} onFavoriteToggle={onFavoriteToggle}/>
          )
          : (

          <ServiceItemSkeleton key={index}  />
          )
        )}
      </Box>

      <Pagination
        count={totalPages}
        page={page}
        onChange={handleChangePage}
        color="primary"
        sx={{
          mt: 10,
          [`& .${paginationClasses.ul}`]: {
            justifyContent: 'center',
          },
        }}
      />
    </>
  );
}

JobList.propTypes = {
  jobs: PropTypes.array,
  loading: PropTypes.bool,
  favorites: PropTypes.array.isRequired,
  onFavoriteToggle: PropTypes.func.isRequired,
  columns: PropTypes.number, // New prop for columns

};
