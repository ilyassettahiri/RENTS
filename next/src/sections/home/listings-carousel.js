'use client';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';

import ListingItem from 'src/sections/components/listings/list/listing-item';

export default function ListingsCarousel({ tours, title }) {
  return (
    <>
      <Typography variant="h4" sx={{ my: 3 }}>
        {title}
      </Typography>

      <Box
        sx={{
          display: 'flex', // Use flexbox for the scrolling layout
          overflowX: 'auto', // Enable horizontal scrolling
          whiteSpace: 'nowrap', // Prevent items from wrapping
          gap: 3, // Add spacing between items
          padding: 1, // Add padding around the container
          scrollbarWidth: 'none', // Hide scrollbar in Firefox
          '&::-webkit-scrollbar': {
            display: 'none', // Hide scrollbar in Chrome and Safari
          },
        }}
      >
        {tours.map((tour) => (
          <Box
          key={tour.id}
          sx={{
            flex: '0 0 auto', // Prevent items from shrinking or growing
            width: { xs: '100%', md: '30%' }, // Set width based on viewport size
            maxWidth: '350px', // Constrain the maximum width
            minWidth: '200px', // Set a minimum width for consistency
          }}
          >
            <ListingItem tour={tour} />
          </Box>
        ))}
      </Box>
    </>
  );
}

ListingsCarousel.propTypes = {
  tours: PropTypes.array,
  title: PropTypes.string,
};
