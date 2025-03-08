'use client';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import ServiceItem from 'src/sections/components/services/list/services-item';
import JobItem from 'src/sections/components/services/list/job-item';

export default function ListingsCarouselService({ tours, title, category = 'services' }) {
  const ItemComponent = category === 'services' ? ServiceItem : JobItem;

  return (
    <>
      <Typography variant="h4" sx={{ my: 3 }}>
        {title}
      </Typography>

      <Box
        sx={{
          display: { xs: 'flex', md: 'flex' }, // Flex display for both mobile and desktop
          overflowX: 'auto',

          gap: { xs: 1, md: 2 },
          py: 3,
          px: 1,
          scrollbarWidth: 'none', // Hide scrollbar in Firefox
          '&::-webkit-scrollbar': {
            display: 'none', // Hide scrollbar in Chrome, Safari
          },
        }}
      >
        {tours.map((tour) => (
          <Box
          key={tour.id}
          sx={{
            flex: '0 0 auto', // Prevent items from shrinking or growing
            width: { xs: '100%', md: '30%' }, // Set width based on viewport size
            maxWidth: '360px',
            minWidth: '300px'
          }}
          >
            <ItemComponent job={tour} />
          </Box>
        ))}
      </Box>
    </>
  );
}

ListingsCarouselService.propTypes = {
  tours: PropTypes.array.isRequired,
  title: PropTypes.string,
  category: PropTypes.string,
};
