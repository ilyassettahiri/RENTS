'use client';

import { useState, useCallback, useContext, useMemo } from "react";
import PropTypes from 'prop-types';

import { useTranslate } from 'src/locales/use-locales';

import { AuthContext } from 'src/context/AuthContextProvider';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/routes/hooks';

import { paths as getPaths } from 'src/routes/paths';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';


import ServiceSearch from 'src/sections/components/services/filters/services-search';


import ListingsCarousel from 'src/sections/home/listings-carousel';
import ListingList from 'src/sections/components/listings/list/listings-list';



import HomeHero from './home-hero';







const categories = [

  { value: 'villas', label: 'Villas' },
  { value: 'cars', label: 'Cars' },
  { value: 'apartments', label: 'Apartments' },


  { value: 'motorcycles', label: 'Motorcycles' },

  { value: 'surf', label: 'Surf' },

  { value: 'transportation', label: 'Transportation' },





  { value: 'bicycles', label: 'Bicycles' },


  { value: 'boats', label: 'Boats' },

  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'riads', label: 'Riads' },

  { value: 'scooters', label: 'Scooters' },
  { value: 'diving', label: 'Diving' },
  { value: 'trucks', label: 'Trucks' },
  { value: 'caravans', label: 'Caravans' },

  { value: 'clothes', label: 'Clothes' },
  { value: 'engins', label: 'Engins' },
  { value: 'drones', label: 'Drones' },
  { value: 'offices', label: 'Offices' },
  { value: 'electrical-tools', label: 'Electrical Tools' },
  { value: 'football', label: 'Football' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'golf', label: 'Golf' },
  { value: 'home-appliances', label: 'Home Appliances' },

  { value: 'jewelry', label: 'Jewelry' },
  { value: 'ladders', label: 'Ladders' },

  { value: 'lighting', label: 'Lighting' },
  { value: 'books', label: 'Books' },
  { value: 'shops', label: 'Shops' },
  { value: 'houses', label: 'Houses' },
  { value: 'mechanical-tools', label: 'Mechanical Tools' },




  { value: 'boxing', label: 'Boxing' },

  { value: 'cameras', label: 'Cameras' },



  { value: 'tents', label: 'Tents' },
  { value: 'lands', label: 'Lands' },
  { value: 'audio', label: 'Audio' },
  { value: 'tablets', label: 'Tablets' },
  { value: 'laptops', label: 'Laptops' },
  { value: 'sound-systems', label: 'Sound Systems' },
  { value: 'routers', label: 'Routers' },
  { value: 'chargers', label: 'Chargers' },
  { value: 'gym', label: 'Gym' },
  { value: 'musical', label: 'Musical' },

  { value: 'power-tools', label: 'Power Tools' },
  { value: 'pressure-washers', label: 'Pressure Washers' },
  { value: 'printers', label: 'Printers' },
  { value: 'hunting', label: 'Hunting' },
  { value: 'billiard', label: 'Billiard' }
];



// Plural-to-singular map for SEO slugs
const seoCategoryMap = {

  cars:              'car',
  villas:            'villa',
  apartments:        'apartment',
  houses:            'house',
  offices:           'office',
  motorcycles:       'motorcycle',
  surf:              'surf',
  transportation:    'transportation',
  bicycles:          'bicycle',
  boats:             'boat',
  'airport-taxis':   'airport-taxi',
  riads:             'riad',
  scooters:          'scooter',
  diving:            'diving',
  trucks:            'truck',
  caravans:          'caravan',
  clothes:           'clothing',
  engins:            'engin',
  drones:            'drone',

  'electrical-tools':'electrical-tool',
  football:          'football',
  tennis:            'tennis',
  furniture:         'furniture',
  gaming:            'gaming',
  golf:              'golf',
  'home-appliances':'home-appliance',
  jewelry:           'jewelry',
  ladders:           'ladder',
  lighting:          'lighting',
  books:             'book',
  shops:             'shop',

  'mechanical-tools':'mechanical-tool',
  boxing:            'boxing',
  cameras:           'camera',
  tents:             'tent',
  lands:             'land',
  audio:             'audio',
  tablets:           'tablet',
  laptops:           'laptop',
  'sound-systems':  'sound-system',
  routers:           'router',
  chargers:          'charger',
  gym:               'gym',
  musical:           'musical-instrument',
  'power-tools':     'power-tool',
  'pressure-washers':'pressure-washer',
  printers:          'printer',
  hunting:           'hunting',
  billiard:          'billiard',
};





const keywordCategoryMap = {


};


export default function HomeView({ homeData }) {



  const router = useRouter();



  const {t, currentLang } = useTranslate();


  const paths = getPaths(currentLang.value);




  const [favorites, setFavorites] = useState(homeData?.favorites || []);




  const { handleCategoryClick } = useContext(AuthContext);


















  const memoizedHomeData = useMemo(() => {
    if (!homeData) return {};

    const attributes = homeData.data || [];



    return {
      billiards: attributes.filter((item) => item.type === 'billiards'),
      velos: attributes.filter((item) => item.type === 'velos'),
      apartments: attributes.filter((item) => item.type === 'apartments'),
      activities: attributes.filter((item) => item.type === 'villas'),



    };
  }, [homeData]);

  const {
    billiards = [],
    velos = [],
    apartments = [],
    activities = [],

  } = memoizedHomeData;






  const handleFavoriteToggle = useCallback((id, isFavorite) => {
    setFavorites(prevFavorites =>
      isFavorite ? [...prevFavorites, id] : prevFavorites.filter(favId => favId !== id)
    );
  }, []);






  const handleSearch = useCallback((routeparams) => {
    const { searchLocation, searchCategories, searchKeyword } = routeparams;

    // Use "all-morocco" as the default if searchLocation is empty
    const location = searchLocation || "all-morocco";

    // Construct the base URL path
    let newPath = `${paths.home}/${location}`;
    if (searchCategories) {
      const singular = seoCategoryMap[searchCategories] || searchCategories;
      newPath += `/${singular}-rentals`;


    }

    // Only add the searchKeyword if it's provided
    const searchQuery = searchKeyword ? `?searchKeyword=${searchKeyword}` : '';

    // Navigate to the new URL with router.push
    router.push(`${newPath}${searchQuery}`);
  }, [router, paths.home]);



  return (
    <>

      <Box sx={{ position: 'relative' }}>





            <Typography variant="h1" sx={{ display: 'none'}}>Rent Anything in Morocco: Cars, Bikes & More</Typography>
            <Typography variant="h2" sx={{ display: 'none'}}> Browse Morocco’s top rental options on RENTS.ma. Rent cars, homes, bikes, and more from a reliable platform that makes renting easy</Typography>



            <HomeHero tours={categories} categoryy="villas"/>







        <Container

          maxWidth={false}

          sx={{
            mb: { xs: 18, md: 14 },
            mt: { xs: -20, md: -14 },

            left: { md: 0 },
            right: { md: 0 },
            bottom: { md: 0 },
            mx: { md: 'auto' },
            paddingLeft: {xs: '8px', lg: '50px' },
            paddingRight: {xs: '8px', lg: '50px' },

            position: { md: 'absolute' },
          }}
        >






                  <ServiceSearch

                    onCategoryClick={handleCategoryClick}
                    onSearch={handleSearch}
                    categories={categories}
                    keywordCategoryMap={keywordCategoryMap}
                    sx={{
                      color: { md: 'common.white' },

                      colorr: "white",

                      placeholderColor: {
                        xs: '#919EAB',
                        md: '#F4F6F8',
                      },

                      bgcolor: (theme) => ({

                        md: alpha(theme.palette.common.white, 0.08),
                      }),
                      }}
                  />












        </Container>
      </Box>

      <Container
        maxWidth={false}
        sx={{
          position: 'relative',
          zIndex: 1,
          borderRadius: '20px',

          mt: { xs: -9, md: -4 },

          paddingLeft: {xs: '8px', lg: '50px' },
          paddingRight: {xs: '8px', lg: '50px' },
          backgroundColor: 'white',
        }}
      >


        <Stack sx={{ py: 4,   }}/>


            <Typography variant="h2" sx={{ display: 'none'}}> Discover Morocco’s Leading Marketplace for Rentals</Typography>
            <Typography variant="h3" sx={{ display: 'none'}}> Rentals in Morocco, Car rentals, Property rentals, Bike rentals, Equipment rentals, Marrakech rentals, Casablanca rentals</Typography>














        <ListingList tours={activities} favorites={favorites} onFavoriteToggle={handleFavoriteToggle} />




        <Stack sx={{ my: 8 }} >
           <ListingsCarousel tours={billiards} title={t('newCarsListings')} />

        </Stack>


        <Stack sx={{ my: 8 }} >
        <ListingsCarousel tours={velos} title={t('New Motorcycles Listings')} />

        </Stack>



        <Stack sx={{ my: 8 }} >
        <ListingsCarousel tours={apartments} title={t('newApartmentListings')} />

        </Stack>


      </Container>




    </>
  );
}









HomeView.propTypes = {
  homeData: PropTypes.shape({
    data: PropTypes.array,

    favorites: PropTypes.array,
  }),
};
