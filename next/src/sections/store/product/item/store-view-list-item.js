'use client';


import { useState, useCallback, useEffect, useMemo } from 'react';


import { useTranslate } from 'src/locales/use-locales';

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/en';
import 'dayjs/locale/fr';
import 'dayjs/locale/ar';

import PropTypes from 'prop-types';

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import { capitalizeFirstLetter } from 'src/utils/format-time';

import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import Image from 'src/components/image';
import useAuthDialog from 'src/hooks/use-authdialog';
import CrudService from 'src/services/cruds-service';

import {
  Carousel,
  useCarousel,

  CarouselArrowNumberButtons,
} from 'src/components/carousell';


import LoginDialog from 'src/sections/auth/login-dialog';

import TimeIcon from 'src/assets/icons/TimeIcon';

import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import FavoriteFilledIcon from 'src/assets/icons/FavoriteFilledIcon';

import TextMaxLine from 'src/components/text-max-line';
import ProductPrice from 'src/sections/store/common/product-price';
import ProductRating from '../../common/product-rating';


dayjs.extend(relativeTime);



export default function StoreViewListItem({ product, favorites = [], onFavoriteToggle, ...other }) {




    const { currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);


  dayjs.locale(currentLang.value);


  const formattedDuration = dayjs(new Date(product.attributes.created_at)).fromNow();




  const { id, category, url, city, jobtype, title } = product.attributes;

  const formatJobType = (jobtypee) => {
    if (!jobtypee) return ""; // Return an empty string if jobtype is null or undefined
    return jobtypee
    .toLowerCase()
    .replace(/[^a-z0-9\u00C0-\u017F\s-]/g, "-") // Replace special characters with hyphens
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-");
  };



  const type = category === 'tours' || category === 'excursions' || category === 'activities' || category === 'services' || category === 'jobs' || category === 'restaurants'
    ? formatJobType(jobtype)
    : `${category}-for-rent`;


  const getHref = () => {
    if (category === 'services') {
      return `${paths.career.root}/${city}/${type}/${url}`;
    }
    if (category === 'jobs') {
      return `${paths.job.root}/${city}/${type}/${url}`;
    }

    if (category === 'restaurants') {
      return `${paths.restaurant.restaurants}/${city}/${type}/${url}`;
    }

    if (category === 'activities') {
      return `${paths.activitie.activities}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }


    if (category === 'tours') {
      return `${paths.tour.tours}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    if (category === 'excursions') {
      return `${paths.excursion.excursions}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    return `${paths.travel.tour}/${city}/${category}/${type}/${url}`;
  };


  const isFavorite = favorites.some((favorite) => favorite.category === category && favorite.id === id);
  const [favorite, setFavorite] = useState(isFavorite);

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();


  const handleChangeFavorite = useCallback(() => {
    requireAuth(async () => {
      try {
        const response = await CrudService.createFavorite(category, url, id);
        setFavorite(response.favorite);
        onFavoriteToggle(id, response.favorite);
      } catch (error) {
        console.error('Failed to update favorite:', error);
      }
    });
  }, [requireAuth, category, url, id, onFavoriteToggle]);



  useEffect(() => {
    setFavorite(isFavorite); // Ensure state is updated when favorites prop changes
  }, [isFavorite]);

  return (

    <>

        <Stack
          direction="row"
          sx={{
            position: 'relative',
            '&:hover .add-to-cart': {
              opacity: 1,
            },
          }}
          {...other}
        >



                <Checkbox
                    color="error"
                    checked={favorite}
                    onChange={handleChangeFavorite}
                    icon={<FavoriteIcon color="white"/>}
                    inputProps={{ 'aria-label': 'Mark as favorite' }}
                    checkedIcon={<FavoriteFilledIcon color="red"/>}
                    sx={{ color: 'common.white', position: 'absolute', m: 1, top: 0, left: 0, zIndex: 9  }}
                  />




          <Box
            sx={{
              mr: 2,
              width: 200,
              flexShrink: 0,
              borderRadius: 1.5,
              bgcolor: 'background.neutral',
              overflow: 'hidden', // Ensure the carousel respects the borderRadius
            }}
          >
            <CarouselBasic1 data={product.attributes.images} category={category} title={title} url={url} city={city} type={type} paths={paths}/>
          </Box>

          <Stack spacing={1}>
            <Stack spacing={0.5}>


              <ProductPrice

              price={product.attributes.price}

              per={product.attributes.per}
              sx={{ typography: 'body2' }}

              />


              <Link component={RouterLink}

              href={getHref()}


              color="inherit">
                <TextMaxLine variant="h4" line={1}>

                  {capitalizeFirstLetter(product.attributes.title)}
                </TextMaxLine>
              </Link>
            </Stack>

            <ProductRating ratingNumber={product.attributes.averageRating} label={`${product.attributes.totalReviews} reviews`} />

            <Stack
                      direction="row"
                      alignItems="center"
                      sx={{ typography: 'body2', color: 'text.secondary' }}
                    >
                        <TimeIcon color="#637381" width={13} />



                          <Box sx={{ml: 0.5, typography: 'body2' }}>
                          {formattedDuration}
                          </Box>




            </Stack>



          </Stack>
        </Stack>

        <LoginDialog open={loginDialogOpen} onClose={handleLoginDialogClose} />

    </>

  );
}

StoreViewListItem.propTypes = {
  product: PropTypes.shape({
    attributes: PropTypes.shape({
      status: PropTypes.string,
      picture: PropTypes.string,
      category: PropTypes.string,
      title: PropTypes.string,
      averageRating: PropTypes.number,
      totalReviews: PropTypes.number,
      created_at: PropTypes.string,
      price: PropTypes.number,
      per: PropTypes.string,

      images: PropTypes.array.isRequired,
      id: PropTypes.number,
      city: PropTypes.string,
      jobtype: PropTypes.string.isRequired,

      type: PropTypes.string,
      url: PropTypes.string, // Added missing prop validation

    }),
  }),

  favorites: PropTypes.array,
  onFavoriteToggle: PropTypes.func.isRequired,
};


StoreViewListItem.defaultProps = {
  favorites: [],
};


function CarouselBasic1({ data, category, title, url, city, type, paths }) {
  const carousel = useCarousel({
    autoplay: false,
  });




  const getHref = () => {
    if (category === 'services') {
      return `${paths.career.root}/${city}/${type}/${url}`;
    }
    if (category === 'jobs') {
      return `${paths.job.root}/${city}/${type}/${url}`;
    }

    if (category === 'restaurants') {
      return `${paths.restaurant.restaurants}/${city}/${type}/${url}`;
    }

    if (category === 'activities') {
      return `${paths.activitie.activities}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }


    if (category === 'tours') {
      return `${paths.tour.tours}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    if (category === 'excursions') {
      return `${paths.excursion.excursions}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    return `${paths.travel.tour}/${city}/${category}/${type}/${url}`;
  };




  return (
    <>
      <Carousel carousel={carousel}>
        {data.map((item, index) => (


            <Link
              key={index}
              href={getHref()}
              component={RouterLink}
            >
                  <Image
                    key={index}
                    alt={title}

                    src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${item.picturesmall}`}
                    ratio={{ xs: '1/1', md: '1/1' }}
                  />

            </Link>


        ))}
      </Carousel>

      <CarouselArrowNumberButtons
          {...carousel.arrows}
          options={carousel.options}
          totalSlides={carousel.dots.dotCount}
          selectedIndex={carousel.dots.selectedIndex + 1}
          sx={{
            position: 'absolute',
            bottom: 16,
            right: 16,
          }}
      />
    </>
  );
}

CarouselBasic1.propTypes = {
  data: PropTypes.array.isRequired,

  city: PropTypes.string.isRequired,
  type: PropTypes.string.isRequired,
  category: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  paths: PropTypes.object.isRequired,


  url: PropTypes.string.isRequired,
};
