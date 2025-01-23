'use client';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';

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
          whiteSpace: 'nowrap',
          gap: { xs: 2, md: 3 },
          padding: 1,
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
            width: { xs: '98%', md: '30%' }, // Set width based on viewport size
            maxWidth: '350px', // Constrain the maximum width
            minWidth: '200px', // Set a minimum width for consistency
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
