'use client';


import PropTypes from 'prop-types';
import { useState, useCallback, useEffect, useMemo  } from 'react';
import { useTranslate } from 'src/locales/use-locales';

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/en';
import 'dayjs/locale/fr';
import 'dayjs/locale/ar';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';
import CardActionArea from '@mui/material/CardActionArea';
import useAuthDialog from 'src/hooks/use-authdialog';
import CrudService from 'src/services/cruds-service';

import { capitalizeFirstLetter } from 'src/utils/format-time';

import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useRouter } from 'src/routes/hooks';

import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import TextMaxLine from 'src/components/text-max-line';
import Verified from 'src/sections/components/listings/list/verified';

import Popover from '@mui/material/Popover';
import Checkbox from '@mui/material/Checkbox';

import Typography from '@mui/material/Typography';

import { fShortenNumber } from 'src/utils/format-number';
import LoginDialog from 'src/sections/auth/login-dialog';
import ChatIcon from 'src/assets/icons/ChatIcon';
import StoreIcon from 'src/assets/icons/StoreIcon';
import ViewIcon from 'src/assets/icons/ViewIcon';

import TimeIcon from 'src/assets/icons/TimeIcon';
import LocationIcon from 'src/assets/icons/LocationIcon';
import PhoneIcon from 'src/assets/icons/PhoneIcon';
import WhatsappIcon from 'src/assets/icons/WhatsappIcon';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import FavoriteFilledIcon from 'src/assets/icons/FavoriteFilledIcon';


dayjs.extend(relativeTime);




const StyledButton = styled((props) => (
  <CardActionArea sx={{ borderRadius: 0.5 }} {...props} />
))(({ theme }) => ({
  ...theme.typography.body0,
  padding: `${theme.spacing(1)} `,
  border: '1px solid #ddd',
  borderRadius: theme.shape.borderRadius,

  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(1),


}));



export default function ListingHeader({ tour, seller, favorites = [], onFavoriteToggle }) {
  const { attributes } = tour;
  const { title, city,phone, created_at, average_rating, total_reviews,category,url, id, jobtype } = attributes;
  const { name, profile_image, id: sellerId, url: sellerUrl, created_at : sellerCreated_at  } = seller;



    const {t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);


  dayjs.locale(currentLang.value);


  const formattedDuration = dayjs(new Date(created_at)).fromNow();






  const year = dayjs(sellerCreated_at).format('YYYY');


  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const isFavorite = favorites.includes(id);
  const [favorite, setFavorite] = useState(isFavorite);
  const router = useRouter();



  const [opencall, setOpencall] = useState(null);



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
      router.push(`${paths.eCommerce.chat}?userID=${sellerId}`);
    });
  }, [requireAuth, sellerId, router, paths.eCommerce.chat]);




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
    if (category === 'activities') {
      return `${paths.activitie.activities}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    if (category === 'tours') {
      return `${paths.tour.tours}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    if (category === 'excursions') {
      return `${paths.excursion.excursions}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }

    if (category === 'jobs') {
      return `${paths.job.root}/${city}/${type}/${url}`;
    }

    if (category === 'restaurants') {
      return `${paths.restaurant.restaurants}/${city}/${type}/${url}`;
    }

    return `${paths.travel.tour}/${city}/${category}/${type}/${url}`;
  };



  useEffect(() => {
    setFavorite(isFavorite); // Ensure state is updated when favorites prop changes
  }, [isFavorite]);


  return (
    <>

        <Typography variant="h1" component="h1" sx={{ mb: 3,textAlign: { xs: 'center', md: 'left' }, }}>

          {capitalizeFirstLetter(title)}
        </Typography>




      <Stack spacing={3} direction="row"

        justifyContent={{ xs: 'center', md: 'flex-start' }}
        flexWrap={{ xs: 'wrap', md: 'nowrap' }}
      >



            <Stack direction="row" alignItems="center" sx={{ typography: 'body2' }}>
                              <LocationIcon width={20} height={20} color="black"   />



                              <TextMaxLine variant="body2" line={1} sx={{ ml: 0.4 }}>
                                {capitalizeFirstLetter(city)}
                              </TextMaxLine>


            </Stack>




            <Stack direction="row" alignItems="center" sx={{ typography: 'body2' }}>

                <Box sx={{ display: { xs: 'block', md: 'block' } }}>
                  {category === 'jobs' ? (
                    <Stack spacing={0.5} direction="row" alignItems="center">
                      <ViewIcon />
                      <Box sx={{ typography: 'body2' }}>
                        4600 {t('views')}
                      </Box>
                    </Stack>
                  ) : (
                    <Stack spacing={0.5} direction="row" alignItems="center">
                      <StarFilledIcon color= '#FFAB00'  />
                      <Box >
                        {Number.isInteger(average_rating) ? `${average_rating}.0` : average_rating}
                      </Box>
                      <Box variant="body2" sx={{ color: 'text.secondary' }}>
                        ({fShortenNumber(total_reviews)} {t('Reviews')})
                      </Box>
                    </Stack>
                  )}
                </Box>

            </Stack>


            <Stack direction="row" alignItems="center" flexShrink={0} sx={{ ml: { xs: 0, md: 'auto' } }} >


              <Checkbox
                color="error"
                checked={favorite}
                onChange={handleChangeFavorite}
                icon={<FavoriteIcon color="black"/>}
                checkedIcon={<FavoriteFilledIcon color="red"/>}
                inputProps={{ 'aria-label': 'favorite icon' }}
              />
            </Stack>



      </Stack>




      <Stack spacing={{ xs: 7, lg: 0 }} direction={{ xs: 'column', md: 'row' }} sx={{ my: 7 }}>




          <Box
            sx={{
              flexGrow:  1,
              gap: 1,
              display: 'grid',
              width: { xs: '100%', md: '100%' },
              gridTemplateColumns: {
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(1, 1fr)',
                md: 'repeat(1, 1fr)',
                lg: 'repeat(2, 1fr)',
              },
            }}
          >



            <Stack spacing={1.5} direction="row" alignItems="center" justifyContent={{ xs: 'center', md: 'flex-start' }}>
              <Avatar
                variant="rounded"
                alt={title}
                src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${profile_image}`}
                sx={{ width: 70, height: 70 }}
              />

              <Stack spacing={1}>




                  {sellerUrl ? (
                    <Link
                      component={RouterLink}
                      href={`${paths.eCommerce.stores}/${sellerUrl}`}  // Conditionally set href

                      color="inherit"
                    >


                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <TextMaxLine variant="body1" line={1} sx={{ flexShrink: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {capitalizeFirstLetter(name)}
                            </TextMaxLine>
                            <Verified />
                          </Box>

                    </Link>
                  ) : (



                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <TextMaxLine variant="body1" line={1} sx={{ flexShrink: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {capitalizeFirstLetter(name)}
                              </TextMaxLine>
                              <Verified />
                          </Box>


                  )}





                    {sellerUrl ? (

                            <Stack
                            direction="row"
                            alignItems="center"
                            sx={{ typography: 'body2', color: 'text.secondary' }}
                            >
                              <StoreIcon  color="#637381" width={18}/>
                              <Link component={RouterLink}

                              href={`${paths.eCommerce.stores}/${sellerUrl}`}
                              variant="body2" sx={{ ml: 0.6, color: 'text.secondary' }}>

                                <Box sx={{ typography: 'body2' }}>



                                  <TextMaxLine variant="body2" line={1}>
                                      {t('ViewStore')}
                                  </TextMaxLine>
                                </Box>

                              </Link>


                            </Stack>

                    ) : (

                      <Stack
                        direction="row"
                        alignItems="center"
                        sx={{ typography: 'body2', color: 'text.secondary' }}
                      >



                            <Box sx={{ typography: 'body2' }}>
                            {t('Joined')}: {year}

                            </Box>




                      </Stack>


                    )}

              </Stack>

            </Stack>

          </Box>


        <Stack direction="row" alignItems="center" spacing={2}



           sx={{
            // ▸ mobile: sticky full-width bar   ▸ desktop: original inline row
            display: { xs: 'flex', md: 'flex' },
            position: { xs: 'fixed', md: 'static' },
            bottom: { xs: 0, md: 'auto' },
            left: { xs: 0, md: 'auto' },
            width: { xs: '100%', md: '100%' },
            pb: { xs: 3, md: 0 },
            pt: { xs: 1, md: 0 },
            px: { xs: 2, md: 0 },
            bgcolor: { xs: 'white', md: 'transparent' },


            justifyContent: { xs: 'space-between', md: 'flex-start' },
            zIndex: { xs: 1200, md: 'auto' },      // keep above page content
            ml: { md: 'auto' },                    // stay right-aligned on desktop
          }}

        >



          {/* <StyledButton onClick={handleChatClick} aria-label="facen">
            <ChatIcon width={24} height={24}/>
            <Typography variant="body0" > {t('Chat')}</Typography>

          </StyledButton> */}

          <StyledButton onClick={handleOpenCall} color={opencall ? 'primary' : 'default'} aria-label="fk icon">
            <PhoneIcon width={26} />
            <Typography variant="body0" > Call</Typography>

          </StyledButton>

            <StyledButton

          aria-label="faon"

          onClick={() => {
            const formattedPhone = phone.startsWith('+') ? phone : `+212${phone.replace(/^0/, '')}`;
            const message = encodeURIComponent(`Hello, I'm contacting you about this listing on RENTS.ma : "${title}" - https://rents.ma${getHref()}`);

            window.open(`https://wa.me/${formattedPhone}?text=${message}`, '_blank');

          }}


          >
            <WhatsappIcon width={26} />
            <Typography variant="body0" > Live Chat</Typography>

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
            sx: { width: 300,p: 3  },
          },
        }}
      >



          <StyledButton aria-label="faook icon">
            <PhoneIcon width={26} />
            <Typography variant="body0">

              <Box component="span" sx={{ color: 'primary.main' }}>

                    <a href={`tel:${phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {phone}
                    </a>
              </Box>
            </Typography>
          </StyledButton>
      </Popover>


      <LoginDialog open={loginDialogOpen} onClose={handleLoginDialogClose} />

    </>
  );
}

ListingHeader.propTypes = {
  tour: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string.isRequired,
      phone: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      id: PropTypes.string.isRequired,
      city: PropTypes.string.isRequired,
      jobtype: PropTypes.string.isRequired,

      created_at: PropTypes.string.isRequired,
      average_rating: PropTypes.number.isRequired,
      total_reviews: PropTypes.number.isRequired,
    }).isRequired,
  }).isRequired,

  favorites: PropTypes.array,
  onFavoriteToggle: PropTypes.func.isRequired,

  seller: PropTypes.shape({
    profile_image: PropTypes.string,
    name: PropTypes.string,
    id: PropTypes.number,
    sellerId: PropTypes.number,
    sellerUrl: PropTypes.string,
    url: PropTypes.string,
    created_at: PropTypes.string.isRequired,
    sellerCreated_at: PropTypes.string.isRequired,


  }).isRequired,
};

ListingHeader.defaultProps = {
  favorites: [],
};
