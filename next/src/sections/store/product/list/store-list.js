'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Pagination, { paginationClasses } from '@mui/material/Pagination';
import { alpha } from '@mui/material/styles';

import StoreViewGridItem from '../item/store-view-grid-item';
import StoreViewListItemSkeleton from '../item/store-view-list-item-skeleton';
import StoreViewGridItemSkeleton from '../item/store-view-grid-item-skeleton';

// The list-view card (MUI) is only needed when a visitor switches to list view: load it then.
const StoreViewListItem = dynamic(() => import('../item/store-view-list-item'), { ssr: false });

export default function StoreList({ loading, viewMode, products }) {
  const [page, setPage] = useState(1);
  const itemsPerPage = 24; // was 30; lighter first page on phones

  const handleChangePage = (event, value) => {
    setPage(value);
  };

  const totalPages = Math.ceil(products.length / itemsPerPage);
  // A filter can leave fewer pages than the one open (page 5 of 1 showed an empty grid).
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const paginatedProducts = products.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <>
      {viewMode === 'grid' ? (
        <Box
          display="grid"
          gap={3}
          gridTemplateColumns={{
            xs: 'repeat(1, 1fr)',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
          }}
        >
          {(loading ? [...Array(itemsPerPage)] : paginatedProducts).map((product, index) =>
            product ? (
              <StoreViewGridItem key={product.id} product={product} />
            ) : (
              <StoreViewGridItemSkeleton key={index} />
            )
          )}
        </Box>
      ) : (
        <Stack spacing={2.5}>
          {(loading ? [...Array(itemsPerPage)] : paginatedProducts).map((product, index) =>
            product ? (
              <StoreViewListItem key={product.id} product={product} />
            ) : (
              <StoreViewListItemSkeleton key={index} />
            )
          )}
        </Stack>
      )}

      {totalPages > 1 && (
        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={handleChangePage}
          color="primary"
          sx={{
            mt: 8,
            mb: 4,
            [`& .${paginationClasses.ul}`]: {
              justifyContent: 'center',
              // no extra gap on phones: the 40px page buttons wrapped onto a second line
              gap: { xs: 0, sm: 0.5 },
            },
            '& .MuiPaginationItem-root': {
              borderRadius: '10px',
              fontWeight: 600,
              fontSize: '0.875rem',
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                boxShadow: (theme) =>
                  `0 4px 12px -2px ${alpha(theme.palette.primary.main, 0.4)}`,
              },
            },
          }}
        />
      )}
    </>
  );
}

StoreList.propTypes = {
  loading: PropTypes.bool,
  products: PropTypes.array,
  viewMode: PropTypes.string,
};
