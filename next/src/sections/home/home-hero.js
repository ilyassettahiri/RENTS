'use client';

import {useState, useContext } from 'react';
import { usePathname } from 'next/navigation';
import { AuthContext, seoCategoryMap } from 'src/context/AuthContextProvider';
import { useTranslation } from 'react-i18next';

import dynamic from 'next/dynamic';


import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { bgGradient } from 'src/theme/css';
import Image from 'src/components/image';
import TextMaxLine from 'src/components/text-max-line';


import { useCarousel } from 'src/components/carousell'; // regular import ✅
import { useResponsive } from 'src/hooks/use-responsive';

const Carousel = dynamic(() =>
  import('src/components/carousell').then(mod => mod.Carousel),
  { ssr: false, loading: () => <div style={{ height: 100 }}/> }
);

const CarouselArrowFloatButtons = dynamic(() =>
  import('src/components/carousell').then(mod => mod.CarouselArrowFloatButtons),
  { ssr: false }
);


const reorderTours = (tours, categoryy) => {
  const matchedTour = tours.find((tour) => tour.value === categoryy);
  const otherTours = tours.filter((tour) => tour.value !== categoryy);
  return [matchedTour, ...otherTours].filter(Boolean);
};




export default function HomeHero({ tours, categoryy, city = 'morocco', title, subtitle }) {

  const [selectedIndex, setSelectedIndex] = useState(0);
  const { handleCategoryClick } = useContext(AuthContext);

  // The desktop category slider is hidden on phones with CSS, but it was still downloaded,
  // mounted and initialised there. Mount it only on desktop screens (phones use the simple
  // scrolling row below). False during the server render and first paint, so no mismatch.
  const mdUp = useResponsive('up', 'md');


  const reorderedTours = reorderTours(tours, categoryy);



  const carouselThumb = useCarousel({
    horizontal: true,
    slidesToShow: 8,
    centerMode: false,
    slidesToScroll: 8,
    swipeToSlide: true,
    draggable: true,
    focusOnSelect: true,
    centerPadding: '0px',
    horizontalSwiping: true,
    loop: false,
    totalSlides: tours.length,


  });



  // Same address handleCategoryClick opens, so the phone row can be real links
  const pathname = usePathname();
  const localePrefix = pathname?.match(/^\/(en|fr)(\/|$)/)?.[1];
  const categoryHref = (category) =>
    `/${localePrefix || 'en'}/${(city || 'morocco').toLowerCase()}/${seoCategoryMap[category] || category}-rentals`;

  const handleThumbnailClick = (index, category) => {

    setSelectedIndex(index);

    handleCategoryClick(category, city);
  };

  return (
    <Box sx={{ minHeight: { md: '65vh' }, position: 'relative' }}>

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
                 <CarouselItem categoryy={categoryy} />

        </Box>




          <Stack
            spacing={2}
            justifyContent="center"
            sx={{
              top: 0,
              height: 1,

              width: '100%',
              position: 'absolute',

              paddingLeft: {xs: '8px', lg: '50px' },
              paddingRight: {xs: '8px', lg: '50px' },
              mt: { xs: -6, md: -6 } ,
            }}
          >

              {/* Page headline shown above the categories, so visitors see what the site offers first */}
              {title && (
                <Typography
                  component="h1"
                  sx={{
                    color: 'common.white',
                    textAlign: 'center',
                    fontWeight: 800,
                    lineHeight: 1.25,
                    fontSize: { xs: 22, sm: 28, md: 36 },
                    maxWidth: 900,
                    mx: 'auto',
                    px: 1,
                    textShadow: '0 2px 12px rgba(0,0,0,0.45)',
                  }}
                >
                  {title}
                </Typography>
              )}
              {/* What RENTS.ma is, in one line, under the headline */}
              {subtitle && (
                <Typography
                  sx={{
                    color: 'rgba(255,255,255,0.92)',
                    textAlign: 'center',
                    fontWeight: 500,
                    fontSize: { xs: 14, md: 18 },
                    lineHeight: 1.5,
                    maxWidth: 760,
                    mx: 'auto',
                    px: 2,
                    textShadow: '0 1px 8px rgba(0,0,0,0.5)',
                  }}
                >
                  {subtitle}
                </Typography>
              )}

              {/* Category icons: not on the redesigned home page (it has a subtitle and "Explore by
                  category" tiles below), where they crowded the search bar */}
              {!subtitle && (
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  position: 'relative'
                }}
              >




                        {mdUp && !!reorderedTours.length && (
                          <Carousel carousel={carouselThumb}>
                            {reorderedTours.map((tour, index) => (
                              <ThumbnailItem
                                key={index}
                                tour={tour}
                                selected={selectedIndex === index}
                                onClick={() => handleThumbnailClick(index,tour.value)}
                              />
                            ))}
                          </Carousel>
                        )}


                      {mdUp && (
                        <CarouselArrowFloatButtons {...carouselThumb.arrows} options={carouselThumb.options} />
                      )}



              </Box>
              )}


              {/* For xs screens */}
              {!subtitle && (
              <Box
                sx={{
                  display: { xs: 'flex', md: 'none' }, // Show only on xs
                  overflowX: 'auto',
                  whiteSpace: 'nowrap',
                  gap: 2,
                  padding: 1,
                  scrollbarWidth: 'none', // Firefox
                  '&::-webkit-scrollbar': {
                    display: 'none', // Chrome, Safari
                  },
                }}
              >
                {/* Links (they were plain boxes): long-press / new tab and keyboard work, and search
                    engines see them. A normal tap still goes through handleThumbnailClick. */}
                {reorderedTours.map((tour, index) => (
                  <Box
                    key={tour.id}
                    component="a"
                    href={categoryHref(tour.value)}
                    sx={{
                      display: 'inline-block',
                      color: 'inherit',
                      textDecoration: 'none',
                    }}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      handleThumbnailClick(index, tour.value);
                    }}
                  >
                    <ThumbnailItem
                      tour={tour}
                      selected={selectedIndex === index}
                    />
                  </Box>
                ))}
              </Box>
              )}


          </Stack>


    </Box>
  );
}

HomeHero.propTypes = {
  tours: PropTypes.array,
  categoryy: PropTypes.string.isRequired,
  city: PropTypes.string,
  title: PropTypes.string,
  subtitle: PropTypes.string,


};


function ThumbnailItem({ tour, selected, onClick }) {
  const theme = useTheme();


  const { t } = useTranslation();


  return (
    <Stack
      direction="column"

      alignItems="center"
      spacing={1}
      onClick={onClick}
      sx={{
        px: { xs: 1, md: 2 },
        py: { xs: 1, md: 1 },
        cursor: 'pointer',
        color: 'common.white',
        ...(selected && {
          borderBottom: `4px solid ${theme.palette.common.white}`,

        }),
      }}
    >



        <Image
          alt="" // decorative: the translated category name is shown right next to it

          src={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoryiconcover/${tour.value}.svg`}
          sx={{
            width: 52,
            height: 52,
          }}
        />

        <Stack spacing={0.5}   >
          <TextMaxLine variant="subtitle2" line={1}>



          {t(tour.label)}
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







function CarouselItem({ categoryy }) {
  const theme = useTheme();

  const renderOverlay = (
    <Box
      sx={{
        ...bgGradient({
          startColor: `${alpha(theme.palette.common.black, 0)} 0%`,
          endColor: `${alpha(theme.palette.common.black, 0.9)} 100%`,
        }),
        backgroundColor: alpha(theme.palette.common.black, 0.1),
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
          py: { xs: 35, md: 0 },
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
        <picture>
          {/* Mobile first */}
          <source
            media="(max-width: 768px)"
            srcSet={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${categoryy}-mobile.jpg`}
          />
          {/* Desktop */}
          <source
            media="(min-width: 769px)"
            srcSet={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${categoryy}.jpg`}
          />
          {/* Fallback */}
          <img
            src={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${categoryy}.jpg`}
            // Decorative cover photo (the page H1 describes it); was the English "motorcycles category".
            alt=""
            style={{ width: '100%', height: '65vh', objectFit: 'cover' }}
            loading="eager"
            // Largest image on first screen: ask the browser to fetch it before other images.
            // React supports this attribute; the lint rule's list predates it.
            // eslint-disable-next-line react/no-unknown-property
            fetchPriority="high"


          />
        </picture>
      </Box>
    </Box>
  );
}

CarouselItem.propTypes = {
  categoryy: PropTypes.string.isRequired,

};
