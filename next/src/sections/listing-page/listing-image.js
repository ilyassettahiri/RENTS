'use client';

import { useState, useEffect, useRef,   } from "react";

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { paths as getPaths } from 'src/routes/paths';
import CrudService from 'src/services/cruds-service';
import { useTranslate } from 'src/locales/use-locales';
import { localizeAltText } from 'src/utils/listing-seo';

import Image from 'src/components/image';
import Lightbox, { useLightbox } from 'src/components/lightbox';
import Typography from '@mui/material/Typography';


import {
  Carousel,
  useCarousel,

  CarouselArrowNumberButtons,
} from 'src/components/carousell';



import CustomBreadcrumbs from 'src/components/custom-breadcrumbs';




export default function ListingImage({ images, params }) {



    const { currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const [slides, setSlides] = useState(
    images.map((slide) => ({
      src: `${process.env.NEXT_PUBLIC_IMAGE_LISTING_LARGE}${slide.picture}`,
      // API alt texts are English; localizeAltText rewrites them on French pages.
      alttext: localizeAltText(slide.alttext, currentLang.value) || '',

    }))
  );






  return (
    <>





        <Container
        maxWidth={false}
        sx={{
          overflow: 'hidden',
          paddingLeft: {xs: '8px', lg: '50px' },
          paddingRight: {xs: '8px', lg: '50px' },
          mt: 13,
          display: { xs: 'none', md: 'block' }

        }}
        >



            <Box
              sx={{
                gap: 1,
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(1, 1fr)',
                  md: 'repeat(2, 1fr)',
                },

              }}
            >
              <PhotoItem photo={slides[0].src} alttext={slides[0].alttext}  params={params} id={0} />

              <Box
                sx={{
                  gap: 1,
                  display: 'grid',
                  // A single extra photo fills the right half instead of leaving a gap.
                  gridTemplateColumns: slides.length === 2 ? '1fr' : 'repeat(2, 1fr)',
                  position: 'relative',
                }}
              >
                {slides.slice(1, 4).map((slide, index) => (
                  <PhotoItem
                    key={slide.src}
                    params={params}
                    photo={slide.src}
                    alttext={slide.alttext}
                    id={index + 1}
                    />
                ))}

                {slides.length >= 5 && (
                  <Box
                    sx={{
                      position: 'relative',
                      cursor: 'pointer',
                    }}

                  >
                    <PhotoItem
                      key={slides[4].src}
                      params={params}
                      photo={slides[4].src}
                      alttext={slides[4].alttext}
                      id={4}
                      />
                    {slides.length > 5 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 2,
                        // Let clicks reach the photo underneath so "+N" opens the gallery.
                        pointerEvents: 'none',
                      }}
                    >
                      {/* Decorative count (the photo underneath opens the gallery): was an h4, read
                          out as a heading "+3" before the page title */}
                      <Typography variant="h4" component="span" color="white" aria-hidden="true">
                        +{slides.length - 5}
                      </Typography>
                    </Box>
                    )}
                  </Box>
                )}
              </Box>
            </Box>

        </Container>


        <Box sx={{  display: { xs: 'block', md: 'none' } ,  }}>
          <CarouselThumbnail data={slides}  params={params} />
        </Box>


    </>
  );
}

ListingImage.propTypes = {
  images: PropTypes.arrayOf(
    PropTypes.shape({
      picture: PropTypes.string.isRequired,
      alttext: PropTypes.string,
    })
  ).isRequired,

  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};

// ----------------------------------------------------------------------

function PhotoItem({ photo,  id , alttext, params }) {




  const lightbox = useLightbox([]);

  const fetchedImagesRef = useRef(null); // Using ref to store fetched images



  const [isLightboxOpened, setIsLightboxOpened] = useState(false);
  const [imageToOpen, setImageToOpen] = useState(null);
  const [slides, setSlides] = useState([]);



  useEffect(() => {
    if (isLightboxOpened) {
      if (!fetchedImagesRef.current) { // Check if images are already fetched
        CrudService.getListingpic(params.category, params.url)
          .then((listingpicData) => {
            const dataImages = listingpicData.images.map((image) => ({
              src: `${process.env.NEXT_PUBLIC_IMAGE_LISTING_XLARGE}${image}`,
            }));

            fetchedImagesRef.current = dataImages; // Store fetched images in ref
            setSlides(dataImages);

            if (imageToOpen >= 0 && imageToOpen < dataImages.length) {
              lightbox.onOpen(dataImages[imageToOpen].src);
              lightbox.setSelected(imageToOpen);
            } else {
              console.warn('Image to open not found in fetched images.');
            }
          })
          .catch((error) => {
            console.error('Failed to fetch listing:', error);
          })
          .finally(() => {
            setIsLightboxOpened(false);
            setImageToOpen(null);
          });
      } else {
        // Use already fetched images
        const fetchedImages = fetchedImagesRef.current;
        setSlides(fetchedImages);

        if (imageToOpen >= 0 && imageToOpen < fetchedImages.length) {
          lightbox.onOpen(fetchedImages[imageToOpen].src);
          lightbox.setSelected(imageToOpen);
        } else {
          console.warn('Image to open not found in fetched images.');
        }

        setIsLightboxOpened(false);
        setImageToOpen(null);
      }
    }
  }, [isLightboxOpened, params.category, params.url, lightbox, imageToOpen]);

  const handleImageClick = () => {
    setImageToOpen(id);
    setIsLightboxOpened(true);
  };

  const handleLightboxClose = () => {
    lightbox.onClose();
    lightbox.setSelected(-1);
  };



  return (
    <>
      <Image

        alt={alttext}
        priority={id === 0}
        src={photo}
        ratio={{ xs: '4/6', md: '4/3' }}
        onClick={handleImageClick}
        sx={{
          borderRadius: { xs: 0, md: 2 },
          cursor: 'pointer',
          // Phones: the 2:3 photo was 1.5x the screen width (580px on a 390px phone), so the
          // title sat under the booking bar and the price was off screen. At most 56% of the
          // screen height now; the full photo opens on tap.
          paddingTop: { xs: 'min(150%, 56vh)', md: 'calc(100% / 4 * 3)' },
        }}
      />

      <Lightbox
        index={lightbox.selected}
        slides={slides}
        open={lightbox.open}
        close={handleLightboxClose}
      />
    </>
  );
}

PhotoItem.propTypes = {

  id: PropTypes.number.isRequired,
  photo: PropTypes.string.isRequired,
  alttext: PropTypes.string,

  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,

};

// ----------------------------------------------------------------------


function CarouselThumbnail({ data , params }) {
  const carouselLarge = useCarousel({

  });



  const renderLargeImg = (
    <Box
      sx={{
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <Carousel carousel={carouselLarge}>
        {data.map((item, index) => (
          <PhotoItem
            key={item.src}
            photo={item.src}
            params={params}
            alttext={item.alttext || ''} // Pass alttext here

            id={index}
          />
          ))}
      </Carousel>



        {data.length > 1 && (
        <CarouselArrowNumberButtons
          {...carouselLarge.arrows}
          options={carouselLarge.options}
          // dotCount is 0 until Embla initialises in the browser, which rendered "1/0".
          totalSlides={carouselLarge.dots.dotCount || data.length}
          selectedIndex={carouselLarge.dots.selectedIndex + 1}
          sx={{
            position: 'absolute',
            bottom: 50,
            right: 10,
          }}
        />
        )}
    </Box>
  );



  return (
    <>
      {renderLargeImg}

    </>
  );
}


CarouselThumbnail.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      src: PropTypes.string.isRequired,
      alttext: PropTypes.string,
    })
  ).isRequired,

  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
