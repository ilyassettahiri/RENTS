"use client";


import PropTypes from 'prop-types';
import { useContext } from 'react';
import { useTranslate } from 'src/locales/use-locales';

import { AuthContext } from 'src/context/AuthContextProvider';

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';

import Grid from '@mui/material/Unstable_Grid2';
import Box from '@mui/material/Box';

import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';



import SocialMediaIcons from 'src/layouts/main/SocialMediaIcons';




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




    const {t } = useTranslate();









  const mainFooter = (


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


                <Link variant="subtitle2" sx={{ color: '#C4CDD5' }}

                href="/contact-us"
                >
                  {t('contactUs')}
                </Link>


                  <Link variant="subtitle2" sx={{ color: '#C4CDD5' }}

                  href="/faqs"
                  >
                    {t('helpCenter')}
                  </Link>


                  <Link variant="subtitle2" sx={{ color: '#C4CDD5' }}

                  href="/blog"
                  >
                    {t('blog')}
                  </Link>


                  <Link variant="subtitle2" sx={{ color: '#C4CDD5' }}
                  href="/privacy-policy"
                  >
                  {t('privacyPolicy')}
                  </Link>

                  <Link variant="subtitle2" sx={{ color: '#C4CDD5' }}
                  href="/terms-of-service"
                  >
                  {t('termsOfService')}
                  </Link>

                  <Link variant="subtitle2" sx={{ color: '#C4CDD5' }}

                  href="/about"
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
              {pageLinks.map((list) => (
                <ListDesktop key={list.subheader} list={list} />
              ))}
            </Box>
          </Grid>




        </Grid>








              <Stack spacing={2} alignItems={{ xs: 'center', md: 'center' }} >
                  <SocialMediaIcons/>
              </Stack>

          <Divider />
        <Stack

          justifyContent="center"
          sx={{ py: 2, textAlign: 'center' }}
        >
          <Typography variant="caption" sx={{ color: '#C4CDD5' }}>
            © 2025 RENTS, Leading Rental Marketplace in Morocco. {t('allRightsReserved')}
          </Typography>


        </Stack>
      </Container>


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
            color: '#C4CDD5',
            cursor: 'pointer',
            '&:hover': {
              color: '#FFFFFF',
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



