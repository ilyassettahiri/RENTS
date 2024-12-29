'use client';

import { useState, useEffect, useCallback, useContext, useMemo } from "react";
import PropTypes from 'prop-types';

import { useTranslation } from 'react-i18next';

import { AuthContext } from 'src/context/AuthContextProvider';

import { useRouter } from 'src/routes/hooks';
import { useQuery } from '@tanstack/react-query';

import { paths as getPaths } from 'src/routes/paths';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Container from '@mui/material/Container';
import CrudService from "src/services/cruds-service";
import Stack from '@mui/material/Stack';


import ServiceSearch from 'src/sections/components/services/filters/services-search';


import ListingsCarousel from 'src/sections/home/listings-carousel';


import HomeHeroSkeleton from './home-hero-skeleton';

import HomeHero from './home-hero';

import BlogHomeLatestPosts from '../blog/travel/home-posts';


import ListingList from '../components/listings/list/listings-list';




const categories = [

  { value: 'activities', label: 'Activities' },
  { value: 'apartments', label: 'Apartments' },
  { value: 'cars', label: 'Cars' },

  { value: 'motorcycles', label: 'Motorcycles' },

  { value: 'surf', label: 'Surf' },

  { value: 'transportation', label: 'Transportation' },
  { value: 'offices', label: 'Offices' },

  { value: 'engins', label: 'Engins' },


  { value: 'bicycles', label: 'Bicycles' },
  { value: 'villas', label: 'Villas' },

  { value: 'boats', label: 'Boats' },

  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'riads', label: 'Riads' },

  { value: 'scooters', label: 'Scooters' },
  { value: 'diving', label: 'Diving' },
  { value: 'trucks', label: 'Trucks' },
  { value: 'caravans', label: 'Caravans' },

  { value: 'clothes', label: 'Clothes' },

  { value: 'drones', label: 'Drones' },
  { value: 'eclairage', label: 'Eclairage' },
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
  { value: 'mobilier', label: 'Mobilier' },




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
  { value: 'photography', label: 'Photography' },
  { value: 'power-tools', label: 'Power Tools' },
  { value: 'pressure-washers', label: 'Pressure Washers' },
  { value: 'printers', label: 'Printers' },
  { value: 'hunting', label: 'Hunting' },
  { value: 'billiard', label: 'Billiard' }
];





const tours = categories.map((category, index) => ({
  id: index,
  categories: category,
}));




const keywordCategoryMap = {


};


export default function HomeView({ homeData }) {



  const router = useRouter();


  const { t } = useTranslation();
  const { i18n } = useTranslation();


  const paths = useMemo(() => getPaths(i18n.language), [i18n.language]);




  const [favorites, setFavorites] = useState(homeData?.favorites || []);




  const { handleCategoryClick } = useContext(AuthContext);



  const [isLoading, setIsLoading] = useState(true); // Loading state

  useEffect(() => {
    // Directly set loading to false on component mount
    setIsLoading(false);
  }, []);














  const memoizedHomeData = useMemo(() => {
    if (!homeData) return {};

    const attributes = homeData.data || [];



    return {
      billiards: attributes.filter((item) => item.type === 'billiards'),
      velos: attributes.filter((item) => item.type === 'velos'),
      apartments: attributes.filter((item) => item.type === 'apartments'),
      activities: attributes.filter((item) => item.type === 'activities'),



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

    // Use "all-cities" as the default if searchLocation is empty
    const location = searchLocation || "all-cities";

    // Construct the base URL path
    let newPath = `${paths.home}/${location}`;
    if (searchCategories) {
      newPath += `/${searchCategories}`;
    }

    // Only add the searchKeyword if it's provided
    const searchQuery = searchKeyword ? `?searchKeyword=${searchKeyword}` : '';

    // Navigate to the new URL with router.push
    router.push(`${newPath}${searchQuery}`);
  }, [router, paths.home]);



  return (
    <>

      <Box sx={{ position: 'relative' }}>






          {isLoading ? (
            <HomeHeroSkeleton />
          ) : (
            <HomeHero tours={tours} categoryy="activities"/>

          )}





        <Container

          maxWidth={false}

          sx={{
            mb: { xs: 12, md: 15 },
            mt: { xs: -15, md: 0 },

            left: { md: 0 },
            right: { md: 0 },
            bottom: { md: 0 },
            mx: { md: 'auto' },
            paddingLeft: { lg: '50px' },
            paddingRight: { lg: '50px' },

            position: { md: 'absolute' },
          }}
        >






                  <ServiceSearch
                    colorr="white"
                    onCategoryClick={handleCategoryClick}
                    onSearch={handleSearch}
                    categories={categories}
                    keywordCategoryMap={keywordCategoryMap}
                    sx={{
                      color: { md: 'common.white' },


                      placeholderColor: '#DFE3E8',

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

          mt: { xs: -6, md: -6 },

          paddingLeft: { lg: '50px' },
          paddingRight: { lg: '50px' },
          backgroundColor: 'white',
        }}
      >


        <Stack sx={{ py: 4,   }}/>
















        <ListingList tours={activities} favorites={favorites} loading={isLoading}  onFavoriteToggle={handleFavoriteToggle} />




        <Stack sx={{ my: 5 }} >
           <ListingsCarousel tours={billiards} title={t('newCarsListings')} />

        </Stack>


        <Stack sx={{ my: 5 }} >
        <ListingsCarousel tours={velos} title={t('New Motorcycles Listings')} />

        </Stack>



        <Stack sx={{ my: 5 }} >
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
