"use client";


import PropTypes from 'prop-types';
import { useContext } from 'react';
import { useTranslate } from 'src/locales/use-locales';
import Logo from 'src/components/logo/logo';

import { AuthContext } from 'src/context/AuthContextProvider';
import { alpha, styled } from '@mui/material/styles';

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Button, { buttonClasses } from '@mui/material/Button';

import Grid from '@mui/material/Unstable_Grid2';
import Box from '@mui/material/Box';

import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import AppleIcon from 'src/assets/icons/AppleIcon';
import GooglePlayIcon from 'src/assets/icons/GooglePlayIcon';


import SocialMediaIcons from 'src/layouts/main/SocialMediaIcons';


const StyledAppStoreButton = styled(Button)(({ theme }) => ({
  flexShrink: 0,
  padding: '2px 12px',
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



      { value: 'tents', title: 'Tents',  },
      { value: 'clothes', title: 'Clothes',  },
      { value: 'jewelry', title: 'Jewelry',  },
      { value: 'furniture', title: 'Furniture',  },
      { value: 'home-appliances', title: 'Home Appliances',  },
      { value: 'tents', title: 'Tents',  },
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


    ],
  },



  {
    order: '7',
    subheader: 'LoisirsetDivertissements',
    items: [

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

  const {t } = useTranslate();

  const links = [
    { href: '/contact-us', label: t('contactUs') },
    { href: '/faqs',      label: t('helpCenter') },
    { href: '/blog',      label: t('blog') },
    { href: '/privacy-policy',    label: t('privacyPolicy') },
    { href: '/terms-of-service',  label: t('termsOfService') },
    { href: '/about',     label: t('about') },
  ];










  const mainFooter = (


        <>

          <Container maxWidth={false}
            sx={{
              overflow: 'hidden',
              py: 5 ,
              paddingLeft: {xs: '12px', lg: '50px' },
              paddingRight: {xs: '12px', lg: '50px' },
              bgcolor: '#f1f1f2',
              color: 'black',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',

            }}
          >
            <Grid container spacing={3} justifyContent={{ md: 'space-between' }}>




              <Grid xs={12} md={12} sx={{ display: { xs: 'none', md: 'block' } }}>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, 1fr)', // Adjust number of columns
                    gap: 1, // Spacing between items
                  }}
                >
                  {pageLinks.map((list) => (
                    <ListDesktop key={list.subheader} list={list} />
                  ))}
                </Box>
              </Grid>




            </Grid>





            <Divider
              sx={{
                my: 6,
                borderColor: 'E8E8E8',
                width: '98%',                // 50% width on md+ (and below as well, but it’s hidden)
                mx: 'auto',                  // center it
                display: { xs: 'none', md: 'block' }  // hide on xs, show on md+
              }}
            />


                <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                  <Stack direction="row" spacing={8} alignItems="flex-start">


                    <Box sx={{ width: '30%' }}>
                      <Logo sx={{ width: 120,  }} />

                      <Typography  gutterBottom sx={{ my: 2, typography: 'h6' }}>
                        Social
                      </Typography>
                      <SocialMediaIcons />

                      <Typography  gutterBottom sx={{ my:2, typography: 'h6' }}>
                        Apps
                      </Typography>
                      <AppStoreButton />
                    </Box>


                    <Box sx={{ width: '30%' }}>
                      <Typography gutterBottom sx={{ typography: 'h6' }}>
                        Important Links
                      </Typography>
                      <Stack spacing={1}>
                        {links.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            variant="body2"

                            sx={{
                              color: 'text.secondary',
                              cursor: 'pointer',
                              '&:hover': {
                                color: '#000',
                              },
                            }}
                          >
                            {link.label}
                          </Link>
                        ))}
                      </Stack>
                    </Box>

                    <Box sx={{ width: '30%' }}>
                      <Typography  gutterBottom sx={{ typography: 'h6' }}>
                        Contact Information
                      </Typography>
                      <Stack spacing={0.5}>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          Company: RENTS S.A.R.L
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            Address: Office Suite No. 53, 4th Floor, Mamounia Galleries, Hassan Bounaamani Avenue,
                            Fh 500 – Dakhla District, Agadir 80000, Morocco
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          Phone: +212 631-724613
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          Email: contact@rents.ma
                        </Typography>
                      </Stack>
                    </Box>
                  </Stack>
                </Box>

                  {/* MOBILE: accordion dropdown for each section */}

                  <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                    <Stack spacing={4}>
                      {/* First section: Logo / Social / Apps */}
                      <Box>
                        <Logo sx={{ width: 120, }} />
                        <Typography  sx={{ color: 'black',my:2, typography: 'h6' }}>
                          Social
                        </Typography>
                        <SocialMediaIcons />
                        <Typography  sx={{ color: 'black', my: 2,typography: 'h6' }}>
                          Apps
                        </Typography>
                        <AppStoreButton />
                      </Box>

                      {/* Second section: Important Links */}
                      <Box>
                        <Typography  sx={{ color: 'black', mb: 1, typography: 'h6' }}>
                          Important Links
                        </Typography>
                        <Stack spacing={1}>
                          {links.map((link) => (
                            <Link
                              key={link.href}
                              href={link.href}
                              variant="body2"
                              sx={{ color: 'black' }}
                            >
                              {link.label}
                            </Link>
                          ))}
                        </Stack>
                      </Box>

                      {/* Third section: Company Information */}
                      <Box>
                        <Typography  sx={{  mb: 1, typography: 'h6' }}>
                          Contact Information
                        </Typography>
                        <Stack spacing={0.5}>
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            Company: RENTS S.A.R.L
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            Address: Office Suite No. 53, 4th Floor, Mamounia Galleries, Hassan Bounaamani Avenue,
                            Fh 500 – Dakhla District, Agadir 80000, Morocco

                          </Typography>
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            Phone: +212 631-724613
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            Email: contact@rents.ma
                          </Typography>
                        </Stack>
                      </Box>
                    </Stack>
                  </Box>








          </Container>



            <Stack

            alignItems="center"
            sx={{  py: 3, textAlign: 'center',bgcolor: '#f1f1f2',  }}
            >
            <Typography variant="caption" >
              © 2025 RENTS, Rental Marketplace in Morocco. {t('allRightsReserved')}
            </Typography>


            </Stack>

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
    <Stack spacing={1} alignItems="flex-start">

      {list.items?.map((link) => (
        <Typography
          key={link.title}
          variant="body2"
          onClick={() => handleClick(link.value)}
          sx={{
            color: 'text.secondary',
            cursor: 'pointer',
            '&:hover': {
              color: '#000',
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



function AppStoreButton({ ...other }) {
  return (
    <Stack direction="row" flexWrap="wrap" spacing={2} {...other}>
      <StyledAppStoreButton startIcon={<AppleIcon width={28} />}>
        <Stack alignItems="flex-start">
          <Typography variant="caption" sx={{ opacity: 0.72 }}>
            Download on the
          </Typography>

          <Typography  sx={{ mt: -0.5, typography: 'subtitle1' }}>
            Apple Store
          </Typography>
        </Stack>
      </StyledAppStoreButton>

      <StyledAppStoreButton startIcon={<GooglePlayIcon width={28} />}>
        <Stack alignItems="flex-start">
          <Typography variant="caption" sx={{ opacity: 0.72 }}>
            Download from
          </Typography>

          <Typography  sx={{ mt: -0.5,typography: 'subtitle1' }}>
            Google Play
          </Typography>
        </Stack>
      </StyledAppStoreButton>
    </Stack>
  );
}
