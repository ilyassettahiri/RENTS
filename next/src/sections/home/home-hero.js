'use client';

import { useEffect, useState, useContext } from 'react';
import { AuthContext } from 'src/context/AuthContextProvider';
import { useTranslation } from 'react-i18next';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { useResponsive } from 'src/hooks/use-responsive';
import { bgBlur, bgGradient } from 'src/theme/css';
import Image from 'src/components/image';
import TextMaxLine from 'src/components/text-max-line';
import Carousel, { useCarousel, CarouselArrows } from 'src/components/carousel';




const reorderTours = (tours, categoryy) => {
  const matchedTour = tours.find((tour) => tour.categories.value === categoryy);
  const otherTours = tours.filter((tour) => tour.categories.value !== categoryy);
  return [matchedTour, ...otherTours].filter(Boolean);
};




export default function HomeHero({ tours, categoryy }) {

  const { t } = useTranslation();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const { handleCategoryClick } = useContext(AuthContext);


  const reorderedTours = reorderTours(tours, categoryy);



  const carouselThumb = useCarousel({
    horizontal: true,
    slidesToShow: 6,
    centerMode: false,
    slidesToScroll: 6,
    swipeToSlide: true,
    draggable: true,
    focusOnSelect: true,
    centerPadding: '0px',
    horizontalSwiping: true,
    loop: false,
    totalSlides: tours.length, // Pass the length of tours to useCarousel


  });



  const handleThumbnailClick = (index, category) => {
    setSelectedIndex(index);

    handleCategoryClick(category);
  };

  return (
    <Box sx={{ minHeight: { md: '62vh' }, position: 'relative' }}>

        <Box
          sx={{
            position: 'relative',
            display: 'block',
            overflow: 'hidden',
            margin: 0,
            padding: 0,
            opacity: 1,
            alignItems: 'center',
            color: '#FFFFFF',
            zIndex: 0,
            width: '100%',
            height: '100%',
          }}
        >
         <CarouselItem categoryy={reorderedTours[selectedIndex]?.categories.value}  />
        </Box>




          <Stack
            spacing={2}
            justifyContent="center"
            sx={{
              top: 0,
              height: 1,

              width: '100%',
              position: 'absolute',

              paddingLeft: { lg: '50px' },
              paddingRight: { lg: '50px' },
              mt: { xs: -4, md: -8 } ,
            }}
          >
              <Typography variant="h1" component="h1" sx={{ display: 'none' }}>
              Explore Morocco Largest Rental Marketplace
              Find everything you need to rent across Morocco – from cars, homes, and offices to sports equipment, tools, and more. Discover local services, compare prices, and connect with trusted providers on RENTS.ma.


              </Typography>

              <Box
                sx={{
                  display: { xs: 'none', md: 'block' }, // Show only on md and up
                }}
              >

                  <CarouselArrows filled  onNext={carouselThumb.onNext}
                    onPrev={carouselThumb.onPrev}
                    isPrevDisabled={carouselThumb.isPrevDisabled}
                    isNextDisabled={carouselThumb.isNextDisabled}
                  >


                        {!!reorderedTours.length && (
                          <Carousel {...carouselThumb.carouselSettings} ref={carouselThumb.carouselRef}>
                            {reorderedTours.map((tour, index) => (
                              <ThumbnailItem
                                key={tour.id}
                                tour={tour}
                                selected={selectedIndex === index}
                                onClick={() => handleThumbnailClick(index,tour.categories.value)}
                              />
                            ))}
                          </Carousel>
                        )}


                  </CarouselArrows>


              </Box>


              {/* For xs screens */}
              <Box
                sx={{
                  display: { xs: 'flex', md: 'none' }, // Show only on xs
                  overflowX: 'auto',
                  whiteSpace: 'nowrap',
                  gap: 6,
                  padding: 1,
                  scrollbarWidth: 'none', // Firefox
                  '&::-webkit-scrollbar': {
                    display: 'none', // Chrome, Safari
                  },
                }}
              >
                {reorderedTours.map((tour, index) => (
                  <Box
                    key={tour.id}
                    sx={{
                      display: 'inline-block',

                    }}
                    onClick={() => handleThumbnailClick(index, tour.categories.value)}
                  >
                    <ThumbnailItem
                      tour={tour}
                      selected={selectedIndex === index}
                    />
                  </Box>
                ))}
              </Box>


          </Stack>


    </Box>
  );
}

HomeHero.propTypes = {
  tours: PropTypes.array,
  categoryy: PropTypes.string.isRequired,

};

// ----------------------------------------------------------------------

function CarouselItem({ categoryy }) {
  const theme = useTheme();

  const renderOverlay = (
    <Box
      sx={{
        ...bgGradient({
          startColor: `${alpha(theme.palette.common.black, 0)} 0%`,
          endColor: `${theme.palette.common.black} 100%`,
        }),
        backgroundColor: alpha(theme.palette.common.black, 0.24),
        top: 0,
        left: 0,
        zIndex: 8,
        width: 1,
        height: 1,
        position: 'absolute',
      }}
    />
  );

  return (
    <Box
      sx={{
        display: 'flex',
        textAlign: 'center',
        alignItems: 'center',
        position: 'relative',
        color: 'common.white',
        justifyContent: 'center',
      }}
    >
      <Stack
        alignItems="center"
        sx={{
          zIndex: 9,
          py: { xs: 30, md: 0 },
          position: { md: 'absolute' },
        }}
      />
      <Box
        sx={{
          width: 1,
          height: 1,
          position: {
            xs: 'absolute',
            md: 'relative',
          },
        }}
      >
        {renderOverlay}
        <Image
          alt={`Hero image for ${categoryy} category`}

          src={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${categoryy}.jpg`}
          sx={{
            width: 1,
            height: { xs: 1, md: '58vh' },
          }}
        />
      </Box>
    </Box>
  );
}

CarouselItem.propTypes = {
  categoryy: PropTypes.string.isRequired,

};

// ----------------------------------------------------------------------

function ThumbnailItem({ tour, selected, onClick }) {
  const theme = useTheme();
  const mdUp = useResponsive('up', 'md');

  const { t } = useTranslation();


  return (
    <Stack
    direction={mdUp ? 'row' : 'column'}
      alignItems="center"
      spacing={1}
      onClick={onClick}
      sx={{
        px: { xs: 0.5, md: 1.5 },
        py: { xs: 0.5, md: 1.5 },
        cursor: 'pointer',
        color: 'common.white',
        ...(selected && {
          borderRadius: 2,
          ...bgBlur({
            opacity: 0.08,
            color: theme.palette.common.white,
          }),
        }),
      }}
    >
      <Avatar src={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoryiconcover/${tour.categories.value}.svg`}
      sx={{ width: 45, height: 45 }}
      alt={`${tour.categories.label} icon`}
      />


        <Stack spacing={0.5}   >
          <TextMaxLine variant="h6" line={1}>



          {t(tour.categories.label)}
          </TextMaxLine>

        </Stack>

    </Stack>
  );
}

ThumbnailItem.propTypes = {
  tour: PropTypes.object,
  selected: PropTypes.bool,
  onClick: PropTypes.func,
};
