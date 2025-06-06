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
import { fDate,capitalizeFirstLetter } from 'src/utils/format-time';
import Image from 'src/components/image';
import Verified from 'src/sections/components/listings/list/verified';

import TextMaxLine from 'src/components/text-max-line';
import LoginDialog from 'src/sections/auth/login-dialog';

import ChatIcon from 'src/assets/icons/ChatIcon';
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


export default function JobItem({ job, favorites = [], onFavoriteToggle }) {



    const { currentLang } = useTranslate();


  const paths = getPaths(currentLang.value);

  const { attributes } = job;

  const { title, city,phone,jobtype, picture, averageRating,per, price,seller, created_at, category, url, id, images } = attributes;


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

    if (category === 'jobs') {
      return `${paths.job.root}/${city}/${type}/${url}`;  // Correct URL for jobs category
    }
    return ''; // Default return value if no conditions are met


  };
  const isFavorite = favorites.some((favorite) => favorite.category === category && favorite.id === id);
  const [favorite, setFavorite] = useState(isFavorite);


  const handleChangeFavorite = useCallback(() => {
    requireAuth(async () => {
      try {
        const response = await CrudService.createFavorite(category, url, id);

        console.log('Response Favorite:', response.favorite);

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

          sx={{ px: 1, py: 2 , position: 'relative', boxShadow: (theme) => theme.customShadows.z4,


            '&:hover': {
                boxShadow: (theme) => theme.customShadows.z8,

                '& .favorite-toggle': {
                  opacity: 1,
                  visibility: 'visible',
                  pointerEvents: 'auto',
                },

              },


           }}

        >
                        <Checkbox

                          className="favorite-toggle"
                          color="error"
                          checked={favorite}
                          onChange={handleChangeFavorite}
                          icon={<FavoriteIcon color="black"/>}
                          checkedIcon={<FavoriteFilledIcon color="red"/>}

                          inputProps={{ 'aria-label': 'Mark as favorite' }}
                          sx={{ position: 'absolute', right: 16, top: 16, visibility: 'hidden', }}

                        />




                        <Stack >
                                <Stack direction="row" alignItems="center" spacing={2.5}>




                                    <Image

                                      alt={`${title} - find a job in ${city}`}

                                      src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${picture}`}

                                      sx={{ width: 60, height: 60, borderRadius: 1 }}
                                    />


                                </Stack>

                                <Stack spacing={1.5} sx={{ my: 2 }}>



                                  <Link
                                    component={RouterLink}

                                    href={getHref()}


                                    color="inherit"
                                  >
                                    <TextMaxLine sx={{ typography: 'bodyh6' }} line={1}>

                                      {capitalizeFirstLetter(title)}
                                    </TextMaxLine>
                                  </Link>


                                  <Typography variant="body2" sx={{ color: 'info.main' }}>
                                    {jobtype}
                                  </Typography>

                                  <Stack direction="row"  spacing={1} >
                                    <Typography sx={{ typography: 'caption',color: 'text.disabled' }}>
                                      Posted at:
                                    </Typography>
                                    <Typography sx={{ typography: 'caption', color: 'text.disabled'}}>
                                      {fDate(created_at)}
                                    </Typography>
                                  </Stack>


                                </Stack>








                        </Stack>

                        <Divider sx={{ borderStyle: 'dashed', my: 1 }} />










              <Stack spacing={4} direction={{ xs: 'row', md: 'row' }}>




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
                        alt={`${title} - find a job in ${city}`}

                        src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${seller.profile_image}`}
                        sx={{ width: 40, height: 40 }}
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


                                  <Box sx={{ ml: 0.3, typography: 'caption' }}>


                                    <TextMaxLine variant="caption" line={1}>

                                      {capitalizeFirstLetter(city)}
                                    </TextMaxLine>

                                  </Box>



                            </Stack>


                      </Stack>

                    </Stack>

                  </Box>




                  <Stack spacing={2} direction="row" alignItems="center" flexShrink={0}>



                    <StyledButton aria-label="faok iconh">

                      <ChatIcon width={21} onClick={handleChatClick}/>

                    </StyledButton>



                    <StyledButton aria-label="faok iconz">

                      <WhatsappIcon width={21}



                      onClick={() => {
                        const formattedPhone = phone.startsWith('+') ? phone : `+212${phone.replace(/^0/, '')}`;
                        const message = encodeURIComponent(`Hello, I'm contacting you about this job on RENTS.ma : "${title}" - https://rents.ma${paths.job.root}/${city}/${type}/${url}`);

                        window.open(`https://wa.me/${formattedPhone}?text=${message}`, '_blank');

                      }}

                      />
                    </StyledButton>



                    <StyledButton aria-label="faok icon">

                      <PhoneIcon width={21} onClick={handleOpenCall} color={opencall ? 'primary' : 'default'}/>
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


              <StyledButton aria-label="faok iconr">

                <PhoneIcon width={24} />
                <Typography variant="body1">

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

JobItem.propTypes = {
  job: PropTypes.shape({
    attributes: PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      city: PropTypes.string.isRequired,
      picture: PropTypes.string.isRequired,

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

JobItem.defaultProps = {
  favorites: [],
};

