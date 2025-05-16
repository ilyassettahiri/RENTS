'use client';


import { useState, useCallback, useEffect,  } from 'react';
import PropTypes from 'prop-types';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Checkbox from '@mui/material/Checkbox';
import Avatar from '@mui/material/Avatar';
import Popover from '@mui/material/Popover';
import { capitalizeFirstLetter } from 'src/utils/format-time';
import { useTranslate } from 'src/locales/use-locales';

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/en';
import 'dayjs/locale/fr';
import 'dayjs/locale/ar';
import useAuthDialog from 'src/hooks/use-authdialog';
import { useRouter } from 'src/routes/hooks';

import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { styled } from '@mui/material/styles';
import CardActionArea from '@mui/material/CardActionArea';

import ChatIcon from 'src/assets/icons/ChatIcon';
import TimeIcon from 'src/assets/icons/TimeIcon';
import LocationIcon from 'src/assets/icons/LocationIcon';
import PhoneIcon from 'src/assets/icons/PhoneIcon';
import WhatsappIcon from 'src/assets/icons/WhatsappIcon';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import FavoriteFilledIcon from 'src/assets/icons/FavoriteFilledIcon';

import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import Image from 'src/components/image';
import ProductPrice from 'src/sections/store/common/product-price';

import Verified from 'src/sections/components/listings/list/verified';

import TextMaxLine from 'src/components/text-max-line';
import CrudService from 'src/services/cruds-service';

import {
  Carousel,
  useCarousel,

  CarouselArrowNumberButtons,
} from 'src/components/carousell';


import LoginDialog from 'src/sections/auth/login-dialog';
import { fontSize, fontWeight } from '@mui/system';

dayjs.extend(relativeTime);

const StyledButton = styled((props) => (
  <CardActionArea >
    <Stack direction="row" alignItems="center" spacing={2} {...props} />
  </CardActionArea>
))(({ theme }) => ({
  ...theme.typography.subtitle2,
  padding: `${theme.spacing(0)} ${theme.spacing(0)}`,


}));



export default function ListingsItem({ tour, favorites = [], onFavoriteToggle }) {
  const { attributes } = tour;
  const { title, city,phone,per, price,seller,averageRating, created_at, category, url, id, images } = attributes;


  const { currentLang } = useTranslate();



  const paths = getPaths(currentLang.value);



  dayjs.locale(currentLang.value);


  const formattedDuration = dayjs(new Date(created_at)).fromNow();

  const type = `${category}-for-rent`;


  const [opencall, setOpencall] = useState(null);


  const isFavorite = favorites.some((favorite) => favorite.category === category && favorite.id === id);
  const [favorite, setFavorite] = useState(isFavorite);

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();
  const router = useRouter();


  const handleOpenCall = useCallback((event) => {
    setOpencall(event.currentTarget);
  }, []);

  const handleCloseCall = useCallback(() => {
    setOpencall(null);
  }, []);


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
        <Card sx={{ position: 'relative', boxShadow: (theme) => theme.customShadows.z4 }}>
          {/* Carousel of Images */}
          <Box sx={{ position: 'relative' }}>
            <CarouselBasic1 data={images} category={category} title={title} url={url} city={city} type={type} paths={paths}/>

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
                boxShadow: (theme) => theme.customShadows.z4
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
                color="error"
                checked={favorite}
                onChange={handleChangeFavorite}
                icon={<FavoriteIcon color="white"/>}
                checkedIcon={<FavoriteFilledIcon color="red"/>}
                sx={{ color: 'common.white' }}
                inputProps={{ 'aria-label': 'Mark as favorite' }}
              />
            </Stack>

            {/* City and Duration at the Bottom */}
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
                spacing={0.5}
                direction="row"
                sx={{
                  px: 1,
                  borderRadius: 0.75,

                  typography: 'body2',
                  bgcolor: 'text.primary',
                  color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),

                }}
              >

                <TimeIcon color="white" sx={{ mr: 0.2 }} width={14} />

                 {formattedDuration}
            </Stack> */}

            </Stack>
          </Box>



          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"

            sx={{ px: 1,my:3 }}

          >
                <Stack  >



                  <Link
                    component={RouterLink}
                    href={`${paths.travel.tour}/${city}/${category}/${type}/${url}`}
                    color="inherit"
                  >
                    <TextMaxLine sx={{ typography: 'bodyh6' }}  line={1}>

                      {capitalizeFirstLetter(title)}
                    </TextMaxLine>
                  </Link>
                </Stack>

                <Stack  direction={{ xs: 'column-reverse', md: 'row' }} >





                    <Stack direction="row" alignItems="center" justifyContent="space-between" >

                        <Stack spacing={0.5} direction="row" alignItems="center">
                          <StarFilledIcon sx={{ color: 'black' }} />

                          <Box sx={{ typography: 'subtitle2' }}>
                          {averageRating ? `${parseFloat(averageRating).toFixed(1)}` : '5.0'}
                          </Box>


                        </Stack>

                    </Stack>


                </Stack>

          </Stack>












          <Divider sx={{ borderStyle: 'dashed' }} />

          {/* Seller */}

          <Stack spacing={4} direction={{ xs: 'row', md: 'row' }} sx={{ my: 1.5, px: 1 }}>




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
                    alt={`${title} - ${category} for rent in ${city} - RENTS.ma`}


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
                        <LocationIcon width={17} height={15} color="#637381"  />


                          <Box sx={{ typography: 'caption', ml: 0.3 }} >
                           <TextMaxLine variant="caption" line={1}>

                            {capitalizeFirstLetter(city)}
                            </TextMaxLine>
                          </Box>



                    </Stack>
                  </Stack>

                </Stack>

              </Box>


              <Stack spacing={1.8} direction="row" alignItems="center" flexShrink={0}>

                <StyledButton aria-label="facon">

                  <PhoneIcon width={22} onClick={handleOpenCall} color={opencall ? 'primary' : 'default'}/>
                </StyledButton>


                <StyledButton aria-label="faok icon">

                  <WhatsappIcon width={22}

                    onClick={() => {
                      const formattedPhone = phone.startsWith('+') ? phone : `+212${phone.replace(/^0/, '')}`;
                      const message = encodeURIComponent(`Hello, I'm contacting you about this listing on RENTS.ma : "${title}" - https://rents.ma${paths.travel.tour}/${city}/${category}/${type}/${url}`);

                      window.open(`https://wa.me/${formattedPhone}?text=${message}`, '_blank');

                    }}

                  />
                </StyledButton>



                <StyledButton aria-label="faceboon">

                  <ChatIcon width={22} onClick={handleChatClick}/>

                </StyledButton>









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
                <Typography variant="subtitle2" >

                  Don&apos;t forget to mention the property reference when you call.

                </Typography>

              <Divider sx={{ borderStyle: 'dashed', my: 3 }} />

              <StyledButton aria-label="facebookon">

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

ListingsItem.propTypes = {
  tour: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string.isRequired,
      city: PropTypes.string.isRequired,
      price: PropTypes.number.isRequired,
      phone: PropTypes.string.isRequired,
      averageRating: PropTypes.number.isRequired,
      per: PropTypes.string.isRequired,

      created_at: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      id: PropTypes.string.isRequired,
      images: PropTypes.array.isRequired,
      seller: PropTypes.array.isRequired,

    }).isRequired,
  }).isRequired,
  favorites: PropTypes.array,
  onFavoriteToggle: PropTypes.func.isRequired,
};

ListingsItem.defaultProps = {
  favorites: [],
};

// CarouselBasic1 Component

function CarouselBasic1({ data, category,title, url, city, type, paths }) {
  const carousel = useCarousel({
    axis: 'x',


  });


  return (
    <>

      <Carousel carousel={carousel}>

        {data.map((item, index) => (

            <Link
              key={index}
              href={`${paths.travel.tour}/${city}/${category}/${type}/${url}`}
              component={RouterLink}

            >

                <Image
                  key={index}

                  alt={`${title} - ${category} for rent in ${city} - RENTS.ma`}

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
  url: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  paths: PropTypes.object.isRequired,


};
