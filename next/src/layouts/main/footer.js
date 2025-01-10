"use client";


import PropTypes from 'prop-types';
import { useContext, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { AuthContext } from 'src/context/AuthContextProvider';
import Box from '@mui/material/Box';

import Link from '@mui/material/Link';
import Masonry from '@mui/lab/Masonry';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Collapse from '@mui/material/Collapse';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Unstable_Grid2';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';
import InputAdornment from '@mui/material/InputAdornment';
import Button, { buttonClasses } from '@mui/material/Button';
import { paths as getPaths } from 'src/routes/paths';


import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';
import { useResponsive } from 'src/hooks/use-responsive';


import Logo from 'src/components/logo/logo';
import Iconify from 'src/components/iconify';

import { pageLinks, navConfig } from './config-navigation';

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

export default function Footer() {
  const mdUp = useResponsive('up', 'md');
  const { handleCategoryClick } = useContext(AuthContext);
  const { t } = useTranslation();

  const { i18n } = useTranslation();
  const paths = useMemo(() => getPaths(i18n.language), [i18n.language]);

  const pathname = usePathname();


  const desktopList = pageLinks.sort((listA, listB) => Number(listA.order) - Number(listB.order));

  const renderLists = desktopList ;




  const mainFooter = (
    <>

      <Container maxWidth={false}
        sx={{
          overflow: 'hidden',
          py: { xs: 4, md: 4 },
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





            <Stack sx={{ display: 'none' }}>
                {[
                    'activities',
                    'apartments',
                    'cars',
                    'motorcycles',
                    'surf',
                    'transportation',
                    'offices',
                    'engins',
                    'bicycles',
                    'villas',
                    'boats',
                    'airport-taxis',
                    'riads',
                    'scooters',
                    'diving',
                    'trucks',
                    'caravans',
                    'clothes',
                    'drones',
                    'eclairage',
                    'electrical-tools',
                    'football',
                    'tennis',
                    'furniture',
                    'gaming',
                    'golf',
                    'home-appliances',
                    'jewelry',
                    'ladders',
                    'lighting',
                    'books',
                    'shops',
                    'houses',
                    'mechanical-tools',
                    'boxing',
                    'cameras',
                    'tents',
                    'lands',
                    'audio',
                    'tablets',
                    'laptops',
                    'sound-systems',
                    'routers',
                    'chargers',
                    'gym',
                    'musical',
                    'photography',
                    'power-tools',
                    'pressure-washers',
                    'printers',
                    'hunting',
                    'billiard'
                ].map((category) => (
                    <>
                        {/* Default city link */}
                        <a
                            href={`https://rents.ma/en/all-cities/${category}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {`https://rents.ma/en/all-cities/${category}`}
                        </a>

                        {/* Default city with category-for-rent */}
                        <a
                            href={`https://rents.ma/en/all-cities/${category}/${category}-for-rent`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {`https://rents.ma/en/all-cities/${category}/${category}-for-rent`}
                        </a>

                        {/* Loop for all cities */}
                        {[
                            'casablanca',
                            'marrakech',
                            'fes',
                            'sale',
                            'tangier',
                            'rabat',
                            'meknes',
                            'oujda',
                            'kenitra',
                            'agadir',
                            'tetouan',
                            'safi',
                            'temara',
                            'inzegan',
                            'mohammedia',
                            'laayoune',
                            'khouribga',
                            'beni-mellal',
                            'el-jadida',
                            'taza',
                            'ait-melloul',
                            'nador',
                            'settat',
                            'ksar-el-kbir',
                            'larache',
                            'khemisset',
                            'guelmim',
                            'berrechid',
                            'wad-zam',
                            'fikih-ben-saleh',
                            'taourirt',
                            'berkane',
                            'sidi-slimane',
                            'errachidia',
                            'sidi-kacem',
                            'khenifra',
                            'tifelt',
                            'ouarzazate',
                            'zagora',
                            'taghazout',
                            'essaouira',
                            'taroudant',
                            'el-kelaa-des-sraghna',
                            'oulad-teima',
                            'youssoufia',
                            'sefrou',
                            'ben-guerir',
                            'tan-tan',
                            'ouazzane',
                            'guercif',
                            'dakhla',
                            'hoceima'
                        ].map((city) => (
                            <>
                                {/* City with category */}
                                <a
                                    href={`https://rents.ma/en/${city}/${category}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {`https://rents.ma/en/${city}/${category}`}
                                </a>

                                {/* City with category-for-rent */}
                                <a
                                    href={`https://rents.ma/en/${city}/${category}/${category}-for-rent`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {`https://rents.ma/en/${city}/${category}/${category}-for-rent`}
                                </a>
                            </>
                        ))}
                    </>
                ))}
            </Stack>





              <Stack spacing={2} alignItems={{ xs: 'center', md: 'flex-start' }}>

                <Typography variant="h6">{t('importantLinks')}</Typography>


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



              <Stack spacing={2} alignItems={{ xs: 'center', md: 'flex-start' }}>
                  <Stack direction="row" alignItems="center">
                    <a href="https://www.facebook.com/profile.php?id=61556972157814" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary">
                        <Iconify icon="mdi:facebook" />
                      </IconButton>
                    </a>
                    <a href="https://www.instagram.com/rents.ma1/" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary">
                        <Iconify icon="mdi:instagram" />
                      </IconButton>
                    </a>
                    <a href="https://x.com/nftsutility" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary">
                        <Iconify icon="mdi:twitter" />
                      </IconButton>
                    </a>
                    <a href="https://www.linkedin.com/company/105228094/" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary">
                        <Iconify icon="mdi:linkedin" />
                      </IconButton>
                    </a>
                  </Stack>
                </Stack>



            </Stack>
          </Grid>

          <Grid xs={12} md={9}>
            {mdUp ? (
              <Masonry columns={6} spacing={2} defaultColumns={6} defaultSpacing={2}>
                {renderLists.map((list) => (
                  <ListDesktop key={list.subheader} list={list} />
                ))}
              </Masonry>
            ) : (
              <Stack spacing={1.5}/>

            )}
          </Grid>
        </Grid>
      </Container>

      <Divider />

      <Container maxWidth={false} sx={{
        paddingLeft: { lg: '50px' },
        paddingRight: { lg: '50px' },
        bgcolor: 'black',
        color: 'white',
        }}>
        <Stack

          justifyContent="center"
          sx={{ py: 3, textAlign: 'center' }}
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
  const { t } = useTranslation();

  const handleClick = (category) => {
    handleCategoryClick(category);

  };

  return (
    <Stack spacing={1.5} alignItems="flex-start">
      <Typography variant="h6"> {t(list.subheader)}</Typography>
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
  const { t } = useTranslation();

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

          <Typography variant="h6" sx={{ mt: -0.5 }}>
            Apple Store
          </Typography>
        </Stack>
      </StyledAppStoreButton>

      <StyledAppStoreButton startIcon={<Iconify icon="logos:google-play-icon" width={28} />}>
        <Stack alignItems="flex-start">
          <Typography variant="caption" sx={{ opacity: 0.72 }}>
            Download from
          </Typography>

          <Typography variant="h6" sx={{ mt: -0.5 }}>
            Google Play
          </Typography>
        </Stack>
      </StyledAppStoreButton>
    </Stack>
  );
}
