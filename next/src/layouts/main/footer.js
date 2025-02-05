"use client";


import PropTypes from 'prop-types';
import { useContext, useMemo } from 'react';
import { useTranslate } from 'src/locales/use-locales';

import { AuthContext } from 'src/context/AuthContextProvider';

import Link from '@mui/material/Link';
import Masonry from '@mui/lab/Masonry';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Collapse from '@mui/material/Collapse';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Unstable_Grid2';
import Box from '@mui/material/Box';

import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';
import Button, { buttonClasses } from '@mui/material/Button';
import { paths as getPaths } from 'src/routes/paths';


import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';
import { useResponsive } from 'src/hooks/use-responsive';


import Iconify from 'src/components/iconify';

import { navConfig } from './config-navigation';

// ----------------------------------------------------------------------

const StyledAppStoreButton = styled(Button)(({ theme }) => ({
  flexShrink: 0,
  padding: '5px 12px',
  color: theme.palette.common.white,
  border: `solid 1px ${alpha(theme.palette.common.black, 0.24)}`,
  background: `linear-gradient(180deg, ${theme.palette.grey[900]} 0%, ${theme.palette.common.black} 100%)`,
  [`& .${buttonClasses.startIcon}`]: {
    marginLeft: 0,
  },
}));

// ----------------------------------------------------------------------

const pageLinks = [

  {
    order: '1',
    subheader: 'Immobilier',
    items: [
      { value: 'apartments', title: 'Apartments',  },
      { value: 'offices', title: 'Offices',  },
      { value: 'shops', title: 'Shops',  },
      { value: 'houses', title: 'Houses',  },
      { value: 'riads', title: 'Riads',  },
      { value: 'lands', title: 'Lands',  },
      { value: 'villas', title: 'Villas',  },
      { value: 'tents', title: 'Tents',  },

    ],
  },

  {
    order: '2',
    subheader: 'MaterielProfessionnel',
    items: [
      { value: 'electrical-tools', title: 'Electrical Tools',  },
      { value: 'ladders', title: 'Ladders',  },
      { value: 'mechanical-tools', title: 'Mechanical Tools',  },
      { value: 'power-tools', title: 'Power Tools',  },
      { value: 'pressure-washers', title: 'Pressure Washers',  },
      { value: 'caravans', title: 'Caravans',  },
      { value: 'airport-taxis', title: 'Airport Taxis',  },
    ],
  },

  {
    order: '3',
    subheader: 'EquipementpourEvenements',
    items: [
      { value: 'eclairage', title: 'Eclairage',  },

      { value: 'photography', title: 'Photography',  },

      { value: 'tents', title: 'Tents',  },
      { value: 'clothes', title: 'Clothes',  },
      { value: 'jewelry', title: 'Jewelry',  },
      { value: 'furniture', title: 'Furniture',  },
      { value: 'home-appliances', title: 'Home Appliances',  },

    ],
  },



  {
    order: '4',
    subheader: 'BienetreSport',
    items: [

      { value: 'boxing', title: 'Boxing',  },
      { value: 'diving', title: 'Diving',  },
      { value: 'football', title: 'Football',  },
      { value: 'golf', title: 'Golf',  },

      { value: 'gym', title: 'Gym',  },
      { value: 'surf', title: 'Surf',  },
      { value: 'tennis', title: 'Tennis',  },
    ],
  },

  {
    order: '5',
    subheader: 'Vehicule',
    items: [
      { value: 'boats', title: 'Boats',  },
      { value: 'trucks', title: 'Trucks',  },

      { value: 'cars', title: 'Cars',  },
      { value: 'engins', title: 'Engins',  },
      { value: 'motorcycles', title: 'Motorcycles',  },
      { value: 'scooters', title: 'Scooters',  },

      { value: 'transportation', title: 'Transportation',  },
      { value: 'bicycles', title: 'Bicycles',  },
    ],
  },


  {
    order: '6',
    subheader: 'Electronic',
    items: [
      { value: 'audio', title: 'Audio',  },
      { value: 'cameras', title: 'Cameras',  },
      { value: 'chargers', title: 'Chargers',  },
      { value: 'drones', title: 'Drones',  },

      { value: 'laptops', title: 'Laptops',  },
      { value: 'lighting', title: 'Lighting',  },
      { value: 'printers', title: 'Printers',  },
      { value: 'sound-systems', title: 'Sound Systems',  },

    ],
  },



  {
    order: '7',
    subheader: 'LoisirsetDivertissements',
    items: [
      { value: 'activities', title: 'Activities',  },
      { value: 'books', title: 'Books',  },
      { value: 'musical', title: 'Musical',  },
      { value: 'routers', title: 'Routers',  },
      { value: 'tablets', title: 'Tablets',  },
      { value: 'gaming', title: 'Gaming',  },
      { value: 'hunting', title: 'Hunting',  },
    ],
  },





];

export default function Footer() {
  const { handleCategoryClick } = useContext(AuthContext);




    const {t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const pathname = usePathname();



  const renderLists = pageLinks ;




  const mainFooter = (
    <>

      <Container maxWidth={false}
        sx={{
          overflow: 'hidden',
          py: 2 ,
          paddingLeft: { lg: '50px' },
          paddingRight: { lg: '50px' },
          bgcolor: 'black',
          color: 'white',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',

        }}
      >
        <Grid container spacing={3} justifyContent={{ md: 'space-between' }}>
          <Grid xs={12} md={3}>
            <Stack spacing={{ xs: 5, md: 5 }} alignItems={{ xs: 'center', md: 'flex-start' }}>








              <Stack spacing={2} alignItems={{ xs: 'center', md: 'flex-start' }}>

                <Typography variant="bodyh6">{t('importantLinks')}</Typography>


                <Link variant="subtitle2" sx={{ color: 'text.secondary' }}

                href={paths.travel.contact}
                >
                  {t('contactUs')}
                </Link>


                  <Link variant="subtitle2" sx={{ color: 'text.secondary' }}

                  href={paths.support}
                  >
                    {t('helpCenter')}
                  </Link>


                  <Link variant="subtitle2" sx={{ color: 'text.secondary' }}

                  href={paths.travel.posts}
                  >
                    {t('blog')}
                  </Link>


                  <Link variant="subtitle2" sx={{ color: 'text.secondary' }}
                  href={paths.travel.privacy}
                  >
                  {t('privacyPolicy')}
                  </Link>

                  <Link variant="subtitle2" sx={{ color: 'text.secondary' }}
                  href={paths.travel.termcondition}
                  >
                  {t('termsOfService')}
                  </Link>

                  <Link variant="subtitle2" sx={{ color: 'text.secondary' }}

                  href={paths.travel.about}
                  >
                  {t('about')}
                  </Link>




              </Stack>





            </Stack>
          </Grid>



          <Grid xs={12} md={9} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)', // Adjust number of columns
                gap: 1, // Spacing between items
              }}
            >
              {renderLists.map((list) => (
                <ListDesktop key={list.subheader} list={list} />
              ))}
            </Box>
          </Grid>




        </Grid>



      </Container>



      <Container maxWidth={false} sx={{
        paddingLeft: { lg: '50px' },
        paddingRight: { lg: '50px' },
        bgcolor: 'black',

        }}>

              <Stack spacing={2} alignItems={{ xs: 'center', md: 'center' }} >
                  <Stack direction="row" alignItems="center">
                    <a href="https://www.facebook.com/profile.php?id=61556972157814" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary" aria-label="facebook icon">
                        <Iconify icon="mdi:facebook" />
                      </IconButton>
                    </a>
                    <a href="https://www.instagram.com/rents.ma1/" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary" aria-label="instagram icon">
                        <Iconify icon="mdi:instagram" />
                      </IconButton>
                    </a>

                    <a href="https://www.pinterest.com/rents025/" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary" aria-label="pinterest icon">
                        <Iconify icon="mdi:pinterest" />
                      </IconButton>
                    </a>
                    <a href="https://x.com/nftsutility" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary" aria-label="twitter icon">
                        <Iconify icon="mdi:twitter" />
                      </IconButton>
                    </a>
                    <a href="https://www.linkedin.com/company/105228094/" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary" aria-label="linkedin icon">
                        <Iconify icon="mdi:linkedin" />
                      </IconButton>
                    </a>
                  </Stack>
              </Stack>

          <Divider />
        <Stack

          justifyContent="center"
          sx={{ py: 2, textAlign: 'center' }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            © 2025 RENTS . {t('allRightsReserved')}
          </Typography>


        </Stack>
      </Container>
    </>
  );

  return <footer>{mainFooter}</footer>;
}

// ----------------------------------------------------------------------
export function ListDesktop({ list }) {
  const { handleCategoryClick } = useContext(AuthContext);
  const { t } = useTranslate();

  const handleClick = (category) => {
    handleCategoryClick(category);

  };

  return (
    <Stack spacing={1.5} alignItems="flex-start">
      <Typography variant="bodyh6"> {t(list.subheader)}</Typography>
      {list.items?.map((link) => (
        <Typography
          key={link.title}
          variant="caption"
          onClick={() => handleClick(link.value)}
          sx={{
            color: 'text.secondary',
            cursor: 'pointer',
            '&:hover': {
              color: 'text.primary',
            },
          }}
        >


          {t(link.title)}
        </Typography>
      ))}
    </Stack>
  );
}

ListDesktop.propTypes = {
  list: PropTypes.shape({
    items: PropTypes.array,
    subheader: PropTypes.string,
  }).isRequired,
};


ListDesktop.propTypes = {
  list: PropTypes.shape({
    items: PropTypes.array,
    subheader: PropTypes.string,
  }),
};

// ----------------------------------------------------------------------

export function ListMobile({ list }) {
  const pathname = usePathname();
  const { t } = useTranslate();

  const listExpand = useBoolean();

  return (
    <Stack spacing={1.5} alignItems="flex-start">
      <Typography
        variant="subtitle2"
        onClick={listExpand.onToggle}
        sx={{
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
        }}
      >


        {t(list.subheader)}
        <Iconify
          width={16}
          icon={listExpand.value ? 'carbon:chevron-down' : 'carbon:chevron-right'}
          sx={{ ml: 0.5 }}
        />
      </Typography>

      <Collapse in={listExpand.value} unmountOnExit sx={{ width: 1 }}>
        <Stack spacing={1.5} alignItems="flex-start">
          {list.items?.map((link) => (
            <Link
              component={RouterLink}
              key={link.title}
              href={link.path}
              variant="caption"
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'text.primary',
                },
                ...(pathname === `${link.path}/` && {
                  color: 'text.primary',
                  fontWeight: 'fontWeightSemiBold',
                }),
              }}
            >
              {link.title}
            </Link>
          ))}
        </Stack>
      </Collapse>
    </Stack>
  );
}

ListMobile.propTypes = {
  list: PropTypes.shape({
    items: PropTypes.array,
    subheader: PropTypes.string,
  }),
};

// ----------------------------------------------------------------------

function AppStoreButton({ ...other }) {
  return (
    <Stack direction="row" flexWrap="wrap" spacing={2} {...other}>
      <StyledAppStoreButton startIcon={<Iconify icon="ri:apple-fill" width={28} />}>
        <Stack alignItems="flex-start">
          <Typography variant="caption" sx={{ opacity: 0.72 }}>
            Download on the
          </Typography>

          <Typography variant="bodyh6" sx={{ mt: -0.5 }}>
            Apple Store
          </Typography>
        </Stack>
      </StyledAppStoreButton>

      <StyledAppStoreButton startIcon={<Iconify icon="logos:google-play-icon" width={28} />}>
        <Stack alignItems="flex-start">
          <Typography variant="caption" sx={{ opacity: 0.72 }}>
            Download from
          </Typography>

          <Typography variant="bodyh6" sx={{ mt: -0.5 }}>
            Google Play
          </Typography>
        </Stack>
      </StyledAppStoreButton>
    </Stack>
  );
}
