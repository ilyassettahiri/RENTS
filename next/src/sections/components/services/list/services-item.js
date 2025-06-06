'use client';



import PropTypes from 'prop-types';
import { useState, useCallback, useEffect,  } from 'react';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import { useTranslate } from 'src/locales/use-locales';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/en';
import 'dayjs/locale/fr';
import 'dayjs/locale/ar';

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Checkbox from '@mui/material/Checkbox';
import Avatar from '@mui/material/Avatar';
import { styled } from '@mui/material/styles';
import CardActionArea from '@mui/material/CardActionArea';
import Popover from '@mui/material/Popover';
import useAuthDialog from 'src/hooks/use-authdialog';
import CrudService from 'src/services/cruds-service';
import { useRouter } from 'src/routes/hooks';

import Typography from '@mui/material/Typography';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { capitalizeFirstLetter } from 'src/utils/format-time';
import Image from 'src/components/image';
import Iconify from 'src/components/iconify';
import ProductPrice from 'src/sections/store/common/product-price';
import Verified from 'src/sections/components/listings/list/verified';

import TextMaxLine from 'src/components/text-max-line';
import Grid from '@mui/material/Unstable_Grid2';


import {
  Carousel,
  useCarousel,

  CarouselArrowNumberButtons,
} from 'src/components/carousell';


import LoginDialog from 'src/sections/auth/login-dialog';

import ChatIcon from 'src/assets/icons/ChatIcon';
import UserIcon from 'src/assets/icons/UserIcon';

import TimeIcon from 'src/assets/icons/TimeIcon';
import LocationIcon from 'src/assets/icons/LocationIcon';
import PhoneIcon from 'src/assets/icons/PhoneIcon';
import WhatsappIcon from 'src/assets/icons/WhatsappIcon';
import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import FavoriteFilledIcon from 'src/assets/icons/FavoriteFilledIcon';

// ----------------------------------------------------------------------
dayjs.extend(relativeTime);


const StyledButton = styled((props) => (
  <CardActionArea >
    <Stack direction="row" alignItems="center" spacing={2} {...props} />
  </CardActionArea>
))(({ theme }) => ({
  ...theme.typography.subtitle2,
  padding: `${theme.spacing(0)} ${theme.spacing(0)}`,


}));


export default function ServiceItem({ job, favorites = [], onFavoriteToggle }) {



    const { currentLang } = useTranslate();


  const paths = getPaths(currentLang.value);

  const { attributes } = job;

  const { title, city,phone,jobtype, averageRating,per, price,seller, created_at, category, url, id, images } = attributes;

  const router = useRouter();

  const formatJobType = (jobtypee) => {
    if (!jobtypee) return ""; // Return an empty string if jobtype is null or undefined
    return jobtypee
    .toLowerCase()
    .replace(/[^a-z0-9\u00C0-\u017F\s-]/g, "-") // Replace special characters with hyphens
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-");
  };

  // Usage
  const type = formatJobType(jobtype);





  dayjs.locale(currentLang.value);


  const formattedDuration = dayjs(new Date(created_at)).fromNow();



  const [opencall, setOpencall] = useState(null);

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();


  const handleOpenCall = useCallback((event) => {
    setOpencall(event.currentTarget);
  }, []);

  const handleCloseCall = useCallback(() => {
    setOpencall(null);
  }, []);

  const getHref = () => {
    if (category === 'services') {
      return `${paths.career.root}/${city}/${type}/${url}`;  // Correct URL for services category
    }

    if (category === 'restaurants') {
      return `${paths.restaurant.restaurants}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    if (category === 'tours') {
      return `${paths.tour.tours}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    if (category === 'activities') {
      return `${paths.activitie.activities}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    return ''; // Default return value if no conditions are met


  };
  const isFavorite = favorites.some((favorite) => favorite.category === category && favorite.id === id);
  const [favorite, setFavorite] = useState(isFavorite);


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


  const handleChatClick = useCallback(() => {
    requireAuth(() => {
      router.push(`${paths.eCommerce.chat}?userID=${seller.id}`);
    });
  }, [requireAuth, seller.id, router, paths.eCommerce.chat]);




  useEffect(() => {
    setFavorite(isFavorite); // Ensure state is updated when favorites prop changes
  }, [isFavorite]);

  return (

    <>
        <Card
          sx={{  boxShadow: (theme) => theme.customShadows.z4,

              '&:hover': {
                boxShadow: (theme) => theme.customShadows.z8,
                // reveal the checkbox only while the card is hovered
                '& .favorite-toggle': {
                  opacity: 1,
                  visibility: 'visible',
                  pointerEvents: 'auto',
                },
              },


          }}
        >
          {/* Carousel of Images */}


          <Box sx={{ position: 'relative',  }}>
            <CarouselBasic1 data={images} category={category} url={url} city={city} type={type} title={title} paths={paths}/>

            {/* Price and Favorite at the Top */}
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                pt: 1.5,
                pl: 2,
                pr: 1.5,
                top: 0,
                width: 1,
                zIndex: 9,
                position: 'absolute',
              }}
            >


              <ProductPrice

              price={price}

              per={per}
              sx={{
                px: 1,
                borderRadius: 0.75,
                typography: 'body2',
                bgcolor: 'rgba(16, 16, 16, 0.8)',
                color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),
              }}

              />

              <Checkbox
                className="favorite-toggle"
                color="error"
                checked={favorite}
                onChange={handleChangeFavorite}
                icon={<FavoriteIcon color="white"/>}
                inputProps={{ 'aria-label': 'Mark as favorite' }}
                checkedIcon={<FavoriteFilledIcon color="red"/>}
                sx={{
                  color: 'common.white',
                  opacity: 0,
                  visibility: 'hidden',
                  pointerEvents: 'none',
                  transition: 'opacity 0.2s',
                }}
              />
            </Stack>


            {/* Duration at the Bottom */}
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                pb: 1.5,
                pl: 2,
                pr: 1.5,
                bottom: 0,
                width: 1,
                zIndex: 9,
                position: 'absolute',
              }}
            >
              {/* <Stack
                spacing={0.6}
                direction="row"
                sx={{
                  px: 1,
                  borderRadius: 0.75,
                  typography: 'body2',
                  bgcolor: 'text.primary',
                  color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),
                }}
              >
                <TimeIcon color="white"  width={14} />


                {formattedDuration}

              </Stack> */}
            </Stack>


          </Box>





          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"

            sx={{ px: 1, my: 3 }}

          >
                <Stack  >



                  <Link
                    component={RouterLink}

                    href={getHref()}


                    color="inherit"
                  >
                    <TextMaxLine sx={{ typography: 'bodyh6' }} line={1}>

                      {capitalizeFirstLetter(title)}
                    </TextMaxLine>
                  </Link>
                </Stack>

                <Stack  direction={{ xs: 'column-reverse', md: 'row' }} >





                    <Stack direction="row" alignItems="center" justifyContent="space-between" >

                        <Stack spacing={0.5} direction="row" alignItems="center">
                          <Iconify width={14} icon="carbon:star-filled" sx={{ color: 'black' }} />

                          <Box sx={{ typography: 'subtitle2' }}>
                          {averageRating ? `${parseFloat(averageRating).toFixed(1)}` : '5.0'}
                          </Box>


                        </Stack>

                    </Stack>


                </Stack>

          </Stack>





          <Divider sx={{ borderStyle: 'dashed',  }} />






            <Stack sx={{ px: 1, py: 1 }}>







            <Stack spacing={4} direction={{ xs: 'row', md: 'row' }} sx={{ my: 0.5,  }}>




                <Box
                  sx={{
                    flexGrow:  1,
                    gap: 1,
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: 'repeat(1, 1fr)',
                      sm: 'repeat(1, 1fr)',
                      md: 'repeat(1, 1fr)',
                      lg: 'repeat(1, 1fr)',
                    },
                  }}
                >



                  <Stack spacing={1} direction="row" alignItems="center">
                    <Avatar
                      variant="rounded"
                      alt={title}
                      src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${seller.profile_image}`}
                      sx={{ width: 45, height: 45 }}
                    />

                    <Stack spacing={0}>







                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <TextMaxLine variant="body2" line={1} sx={{ flexShrink: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {capitalizeFirstLetter(seller.name)}
                          </TextMaxLine>
                          <Verified />
                        </Box>



                          <Stack
                            direction="row"
                            alignItems="center"
                            sx={{ typography: 'body2', color: 'text.secondary' }}
                          >
                              <LocationIcon width={17} height={15} color="#637381"   />


                                <Box sx={{ml: 0.3, typography: 'caption' }}>


                                  <TextMaxLine variant="caption" line={1}>

                                    {capitalizeFirstLetter(city)}
                                  </TextMaxLine>

                                </Box>



                          </Stack>


                    </Stack>

                  </Stack>

                </Box>




                <Stack spacing={2} direction="row" alignItems="center" flexShrink={0}>

                  <StyledButton aria-label="faok icone">

                    <PhoneIcon width={21} onClick={handleOpenCall} color={opencall ? 'primary' : 'default'}/>
                  </StyledButton>


                  <StyledButton aria-label="faok icon">

                    <WhatsappIcon width={21}



                    onClick={() => {
                      const formattedPhone = phone.startsWith('+') ? phone : `+212${phone.replace(/^0/, '')}`;
                      const message = encodeURIComponent(`Hello, I'm contacting you about this listing on RENTS.ma : "${title}" - https://rents.ma${getHref()}`);

                      window.open(`https://wa.me/${formattedPhone}?text=${message}`, '_blank');

                    }}

                    />
                  </StyledButton>



                  <StyledButton aria-label="faok ircon">

                    <ChatIcon width={21} onClick={handleChatClick}/>

                  </StyledButton>









                </Stack>







            </Stack>






            </Stack>


          <Popover
            open={!!opencall}
            onClose={handleCloseCall}
            anchorEl={opencall}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            transformOrigin={{ vertical: 'top', horizontal: 'center' }}
            slotProps={{
              paper: {
                sx: { width: 300,p: 2  },
              },
            }}
          >


              <StyledButton aria-label="faok eicon">

                <PhoneIcon width={24} />
                <Typography variant="subtitle2">

                  <Box component="span" sx={{ color: 'primary.main' }}>

                    <a href={`tel:${phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {phone}
                    </a>
                  </Box>
                </Typography>
              </StyledButton>

          </Popover>



        </Card>

        <LoginDialog open={loginDialogOpen} onClose={handleLoginDialogClose} />

    </>

  );
}

ServiceItem.propTypes = {
  job: PropTypes.shape({
    attributes: PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      city: PropTypes.string.isRequired,
      phone: PropTypes.string.isRequired,
      jobtype: PropTypes.string.isRequired,
      per: PropTypes.string.isRequired,

      category: PropTypes.string.isRequired,
      averageRating: PropTypes.number.isRequired,

      images: PropTypes.array.isRequired,
      seller: PropTypes.shape({
        name: PropTypes.string.isRequired,
        id: PropTypes.number.isRequired,

        profile_image: PropTypes.string.isRequired,
      }).isRequired,
      created_at: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,

  favorites: PropTypes.array,
  onFavoriteToggle: PropTypes.func.isRequired,
};

ServiceItem.defaultProps = {
  favorites: [],
};

// CarouselBasic1 Component

function CarouselBasic1({ data, category, title, url, city, type, paths }) {
  const carousel = useCarousel({
    autoplay: false,
  });


  const getHref = () => {
    if (category === 'services') {
      return `${paths.career.root}/${city}/${type}/${url}`;  // Correct URL for services category
    }

    if (category === 'restaurants') {
      return `${paths.restaurant.restaurants}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    if (category === 'tours') {
      return `${paths.tour.tours}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    if (category === 'activities') {
      return `${paths.activitie.activities}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    return ''; // Default return value if no conditions are met


  };

  const getAltText = () => {
    if (category === 'services') {
      return `${title} - hire a professional in ${city} - RENTS.ma`;
    }

    if (category === 'restaurants') {
      return `${title} - book restaurant in ${city} - RENTS.ma`;
    }

    if (category === 'tours') {
      return `${title} - book tour in ${city} - RENTS.ma`;
    }

    if (category === 'activities') {
      return `${title} - book activity in ${city} - RENTS.ma`;
    }

    return title;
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
                  alt={getAltText()}
                  src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${item.picturesmall}`}
                  ratio={{ xs: '4/3', md: '4/3' }}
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

  category: PropTypes.string.isRequired,
  city: PropTypes.string.isRequired,
  type: PropTypes.string.isRequired,
  paths: PropTypes.object.isRequired,

  title: PropTypes.string.isRequired,

  url: PropTypes.string.isRequired,
};
