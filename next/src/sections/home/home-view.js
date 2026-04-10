'use client';

import { useState, useCallback, useContext, useMemo } from "react";
import PropTypes from 'prop-types';

import { useTranslate } from 'src/locales/use-locales';
import dynamic from 'next/dynamic';

import { AuthContext } from 'src/context/AuthContextProvider';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/routes/hooks';

import { paths as getPaths } from 'src/routes/paths';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';


import ServiceSearch from 'src/sections/components/services/filters/services-search';


import ListingsItemSkeleton from 'src/sections/components/listings/list/listings-item-skeleton';


import HomeHero from './home-hero';


// UPDATE THIS DYNAMIC IMPORT
const ListingList = dynamic(() => import('src/sections/components/listings/list/listings-list'), {
  ssr: false,
  loading: () => (
    <Box
      sx={{
        columnGap: { xs: 3, md: 3 },
        display: 'grid',
        rowGap: { xs: 8, md: 8 },
        gridTemplateColumns: {
          xs: 'repeat(1, 1fr)',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(4, 1fr)',
        },
      }}
    >
      {[...Array(8)].map((_, index) => (
        <ListingsItemSkeleton key={index} />
      ))}
    </Box>
  ),
});






const categories = [

  { value: 'motorcycles', label: 'Motorcycles' },

  { value: 'surf', label: 'Surf' },



  { value: 'cars', label: 'Cars' },
  { value: 'villas', label: 'Villas' },
  { value: 'apartments', label: 'Apartments' },






  { value: 'transportation', label: 'Transportation' },





  { value: 'bicycles', label: 'Bicycles' },


  { value: 'boats', label: 'Boats' },

  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'riads', label: 'Riads' },

  { value: 'scooters', label: 'Scooters' },


  { value: 'caravans', label: 'Caravans' },

  { value: 'cameras', label: 'Cameras' },


  { value: 'electrical-tools', label: 'Electrical Tools' },






  { value: 'mechanical-tools', label: 'Mechanical Tools' },
















  { value: 'power-tools', label: 'Power Tools' },


];



const seoCategoryMap = {

  motorcycles:       'motorcycle',
  surf:              'surf',


  cars:              'car',
  villas:            'villa',
  apartments:        'apartment',



  transportation:    'transportation',
  bicycles:          'bicycle',
  boats:             'boat',
  'airport-taxis':   'airport-taxi',
  riads:             'riad',
  scooters:          'scooter',

  caravans:          'caravan',



  'electrical-tools':'electrical-tool',






  'mechanical-tools':'mechanical-tool',

  cameras:           'camera',






  'power-tools':     'power-tool',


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



      velos: attributes.filter((item) => item.type === 'velos'),






    };
  }, [homeData]);

  const {




    velos = [],





  } = memoizedHomeData;






  const handleFavoriteToggle = useCallback((id, isFavorite) => {
    setFavorites(prevFavorites =>
      isFavorite ? [...prevFavorites, id] : prevFavorites.filter(favId => favId !== id)
    );
  }, []);






  const handleSearch = useCallback((routeparams) => {
    const { searchLocation, searchCategories, searchKeyword } = routeparams;

    // Use "morocco" as the default if searchLocation is empty
    const location = searchLocation || "morocco";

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






            <HomeHero tours={categories} categoryy="motorcycles"/>







        <Container

          maxWidth={false}

          sx={{
            mb: { xs: 18, md: 12 },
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
                      color: { md: 'white' },

                      colorr: "white",

                      placeholderColor: {
                        xs: 'white',
                        md: 'white',
                      },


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















              <ListingList tours={velos} favorites={favorites} loading={false} onFavoriteToggle={handleFavoriteToggle} />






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
