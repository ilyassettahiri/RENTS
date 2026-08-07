import Box from '@mui/material/Box';

import { Image } from 'src/components/image';
import {
  Carousel,
  useCarousel,

  CarouselArrowNumberButtons,
} from 'src/components/carousell';


// ----------------------------------------------------------------------

export function CarouselThumbsX({ data }) {
  const carousel = useCarousel({
    thumbs: {
      slidesToShow: 'auto',
    },
  });

  return (
    <div>
      <Box sx={{ mb: 2.5, position: 'relative' }}>
        <Carousel carousel={carousel} sx={{ borderRadius: 2 }}>
          {data.map((item, index) => (
            <Box key={item.id} sx={{ position: 'relative' }}>

              <Image
                visibleByDefault
                alt={item.title}
                src={item.coverUrl}
                ratio={{ xs: '4/3', sm: '16/10' }}
              />
            </Box>
          ))}
        </Carousel>

        <CarouselArrowNumberButtons
          {...carousel.arrows}
          options={carousel.options}
          totalSlides={carousel.dots.dotCount}
          selectedIndex={carousel.dots.selectedIndex + 1}
          sx={{ right: 16, bottom: 16, position: 'absolute' }}
        />
      </Box>


    </div>
  );
}
