'use client';


import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { useTheme } from '@mui/material/styles';
import { useResponsive } from 'src/hooks/use-responsive';
import Typography from '@mui/material/Typography';


import {
  Carousel,
  useCarousel,
  CarouselDotButtons,
  CarouselArrowBasicButtons,
} from 'src/components/carousell';


import ServiceItem from 'src/sections/components/services/list/services-item';
import JobItem from 'src/sections/components/services/list/job-item';


export default function ListingsCarouselService({ tours, title, category = 'services' }) {
  const theme = useTheme();
  const mdUp = useResponsive('up', 'md');

  const carousel = useCarousel({
    containScroll: true,

    slideSpacing: '20px',

    slidesToShow: { xs: 1.1, md: 3.8 },
    slidesToScroll: { xs: 1, md: 3 },




  });

  const ItemComponent = category === 'services' ? ServiceItem : JobItem;




  return (
    <>


      <Typography variant="h4" sx={{ my: 3 }}>{title}</Typography>


      <Carousel carousel={carousel}>
        {tours.map((tour) => (
          <ItemComponent job={tour} key={tour.id} />
        ))}
      </Carousel>

      <Box display="flex" alignItems="center" justifyContent="space-between" sx={{ mt: 3 }}>

        <Box/>
        <CarouselArrowBasicButtons {...carousel.arrows} options={carousel.options} />

      </Box>


    </>
  );
}

ListingsCarouselService.propTypes = {
  tours: PropTypes.array.isRequired,
  title: PropTypes.string,
  category: PropTypes.string,
};
