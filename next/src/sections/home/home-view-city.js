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







import { ProductSort } from 'src/sections/home/product-sort';

import { ProductFilters } from 'src/sections/home/product-filters';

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


const PRODUCT_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'featured', label: 'Featured' },

  { value: 'priceDesc', label: 'Price: High - Low' },
  { value: 'priceAsc', label: 'Price: Low - High' },
];



const PRODUCT_GENDER_OPTIONS = [
  { label: 'Men', value: 'Men' },
  { label: 'Women', value: 'Women' },
  { label: 'Kids', value: 'Kids' },
];

const PRODUCT_RATING_OPTIONS = ['up4Star', 'up3Star', 'up2Star', 'up1Star'];

const PRODUCT_CATEGORY_OPTIONS = ['Shose', 'Apparel', 'Accessories'];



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



    const memoizedHomeData = useMemo(() => {

      const apartments = homeData?.data.filter(item => item.type === 'apartments') || [];


      const listingsEmpty = !isLoading && !InitialListings.length;

      return {


        apartments,

        favorites: homeData?.favorites || [],
        homeLoading: isLoading,
        homeError,
        listingsEmpty,
      };
    }, [homeData, isLoading, homeError, InitialListings]);








  const handleFavoriteToggle = useCallback((id, isFavorite) => {
    setFavorites(prevFavorites =>
      isFavorite ? [...prevFavorites, id] : prevFavorites.filter(favId => favId !== id)
    );
  }, []);












  const openFilters = useBoolean();

  const [sortBy, setSortBy] = useState('newest');



  const filters = useSetState({
    gender: [],

    rating: '',
    category: 'all',

    priceRange: { start: 0, end: 0 },

  });

  // const { searchResults, searchLoading } = useSearchProducts(debouncedQuery);
  const dataFiltered = applyFilter({ inputData: InitialListings, filters: filters.state, sortBy });


  const canReset =
    filters.state.gender.length > 0 ||

    filters.state.rating !== '' ||
    filters.state.category !== 'all' ||
    filters.state.priceRange.start !== 0 || // Updated check
    filters.state.priceRange.end !== 0;   // Updated check

    const notFound = !dataFiltered.length && canReset;

  const handleSortBy = useCallback((newValue) => {
    setSortBy(newValue);
  }, []);



  const productsEmpty = !InitialListings.length;



  const renderResults = (
    <ProductFiltersResult filters={filters} totalResults={dataFiltered.length} />
  );

  const renderNotFound = <EmptyContent filled sx={{ py: 10 }} />;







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



        <ListingList tours={dataFiltered} loading={isLoading} favorites={favorites} onFavoriteToggle={handleFavoriteToggle}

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



function applyFilter({ inputData, filters, sortBy }) {
  const { gender, category, priceRange, rating } = filters;

  const min = priceRange.start;
  const max = priceRange.end;




  // Sort by
  if (sortBy === 'featured') {
    inputData = orderBy(inputData, ['totalSold'], ['desc']);
  }

  if (sortBy === 'newest') {
    inputData = orderBy(inputData, [(item) => new Date(item.attributes.created_at)], ['desc']);
  }

  if (sortBy === 'priceDesc') {
    inputData = orderBy(inputData, [(item) => Number(item.attributes.price)], ['desc']);
  }

  if (sortBy === 'priceAsc') {
    inputData = orderBy(inputData, [(item) => Number(item.attributes.price)], ['asc']);
  }
  // filters
  if (gender.length) {
    inputData = inputData.filter((product) => product.gender.some((i) => gender.includes(i)));
  }

  if (category !== 'all') {
    inputData = inputData.filter((product) => product.category === category);
  }


  // Apply price filter based on user input only
  if (min !== 0 || max !== 0) {
    inputData = inputData.filter((product) => {
      const price = Number(product.attributes.price);
      // Filter based on the existence of min and/or max
      return (min === 0 || price >= min) && (max === 0 || price <= max);
    });
  }


  if (rating) {
    inputData = inputData.filter((product) => {
      const convertRating = (value) => {
        if (value === 'up4Star') return 4;
        if (value === 'up3Star') return 3;
        if (value === 'up2Star') return 2;
        return 1;
      };
      return product.totalRatings > convertRating(rating);
    });
  }



  return inputData;
}






