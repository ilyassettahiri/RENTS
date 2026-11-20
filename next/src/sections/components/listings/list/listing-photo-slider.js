'use client';

import { useEffect } from 'react';
import PropTypes from 'prop-types';

import Link from '@mui/material/Link';

import { RouterLink } from 'src/routes/components';

import Image from 'src/components/image';
import { Carousel, useCarousel, CarouselArrowNumberButtons } from 'src/components/carousell';

// The card's swipeable photo slider (Embla + MUI). It is loaded only when a visitor shows
// interest in a card (hover, touch, focus or a click on the arrows): before that the card shows
// a plain <img>. Mounting a slider on every card at page load cost phones a lot of CPU time.
export default function ListingPhotoSlider({
  images,
  href,
  title,
  photoAlt,
  startAt = 0,
  ratio = { xs: '4/3', md: '4/3' },
  counterSx = { position: 'absolute', bottom: 15, right: 12 },
}) {
  const carousel = useCarousel({ axis: 'x' });
  const { dotCount, selectedIndex } = carousel.dots;
  const { onClickNext } = carousel.arrows;

  // Opened by the static "next" arrow: go straight to the second photo once the slider is ready.
  useEffect(() => {
    if (startAt > 0 && dotCount > 1 && selectedIndex === 0) onClickNext();
    // Only once, when the slider has measured its slides.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dotCount]);

  return (
    <>
      <Carousel carousel={carousel}>
        {images.map((item, index) => (
          // display:block + lineHeight 0: the inline-block image sat on a 36.8px text line, which
          // added a 13px band under the photo, so the card grew when the slider replaced the photo.
          <Link
            key={index}
            href={href}
            component={RouterLink}
            aria-label={title}
            sx={{ display: 'block', lineHeight: 0 }}
          >
            <Image
              alt={photoAlt}
              src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${item.picturesmall}`}
              ratio={ratio}
            />
          </Link>
        ))}
      </Carousel>

      {/* No "1/1" counter on single-photo listings */}
      {images.length > 1 && (
        <CarouselArrowNumberButtons
          {...carousel.arrows}
          options={carousel.options}
          totalSlides={dotCount || images.length}
          selectedIndex={selectedIndex + 1}
          sx={counterSx}
        />
      )}
    </>
  );
}

ListingPhotoSlider.propTypes = {
  images: PropTypes.array.isRequired,
  href: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  photoAlt: PropTypes.string.isRequired,
  startAt: PropTypes.number,
  // Store cards use their own photo shape and a smaller counter.
  ratio: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  counterSx: PropTypes.object,
};
