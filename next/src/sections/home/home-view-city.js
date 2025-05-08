'use client';

import { useState, useEffect, useCallback, useContext, useMemo } from "react";



import PropTypes from 'prop-types';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';
import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';

import { AuthContext } from 'src/context/AuthContextProvider';
import { orderBy } from 'src/utils/helper';
import { useRouter, useSearchParams} from 'src/routes/hooks';
import { useQuery } from '@tanstack/react-query';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Container from '@mui/material/Container';
import CrudService from "src/services/cruds-service";
import Stack from '@mui/material/Stack';


import ServiceSearch from 'src/sections/components/services/filters/services-search';

import { EmptyContent } from 'src/components/empty-content';







import { ProductFiltersResult } from 'src/sections/home/product-filters-result';

import HomeHero from './home-hero';



import ListingList from '../components/listings/list/listings-list';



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




export default function HomeViewCity({listingData, params }) {




  const searchParams = useSearchParams();
  const router = useRouter();





  const {t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const { city } = params;

  const getsearchKeyword = searchParams.get('searchKeyword');



  const [currentPage, setCurrentPage] = useState(1);

  const [favorites, setFavorites] = useState([]);




  const { selectedCategory, handleCategoryClick } = useContext(AuthContext);




  const { data: homeData, isLoading: isHomeLoading, error: homeError } = useQuery({
    queryKey: ['searchhome', city, getsearchKeyword, currentPage],
    queryFn: () => CrudService.getSearchCity(city, getsearchKeyword, currentPage),
    // Use SSR-fetched listingData as the initial data for page 1
    initialData: currentPage === 1 ? listingData : undefined,
    onError: (error) => {
      console.error('Failed to fetch Home:', error);
    },
  });





  useEffect(() => {
    if (homeData?.favorites) {
      setFavorites(homeData.favorites);

    }
  }, [homeData]);



  // Combine search results or category data
  const InitialListings = useMemo(
    () =>
      homeData?.data.map(item => ({
        type: item.type,
        id: item.id,
        attributes: {
          ...item.attributes,
        },
      })) || homeData?.data || [],
    [homeData]
  );


  const isLoading = isHomeLoading ;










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




            <HomeHero tours={categories} categoryy="villas" city={city}/>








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
                    initialLocation={city}

                    initialKeyword={getsearchKeyword}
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



        <ListingList tours={InitialListings} loading={isLoading} favorites={favorites} onFavoriteToggle={handleFavoriteToggle}

          pagination={homeData?.pagination}
          onPageChange={setCurrentPage}
        />


        <Stack sx={{ my: 5 }} />







      </Container>




    </>
  );
}


HomeViewCity.propTypes = {
  listingData: PropTypes.object.isRequired,

  params: PropTypes.shape({
    city: PropTypes.string.isRequired,

  }).isRequired,



};






