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




import {
  defaultState,
  stateOverrides,
  categoryFilterOptions
} from 'src/sections/home/categoryFilters';



import { ProductSort } from 'src/sections/home/product-sort';

import { ProductFilters } from 'src/sections/home/product-filters';



import { ProductFiltersResult } from 'src/sections/home/product-filters-result';

import ServicesHero from 'src/sections/services-list/services-hero';






import ListingList from '../components/listings/list/listings-list';




const categories = [
  { value: 'apartments', label: 'Apartments' },
  { value: 'cars', label: 'Cars' },
  { value: 'offices', label: 'Offices' },

  { value: 'engins', label: 'Engins' },
  { value: 'lands', label: 'Lands' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'bicycles', label: 'Bicycles' },
  { value: 'villas', label: 'Villas' },
  { value: 'audio', label: 'Audio' },
  { value: 'boats', label: 'Boats' },
  { value: 'boxing', label: 'Boxing' },
  { value: 'cameras', label: 'Cameras' },
  { value: 'trucks', label: 'Trucks' },
  { value: 'caravans', label: 'Caravans' },
  { value: 'chargers', label: 'Chargers' },
  { value: 'clothes', label: 'Clothes' },
  { value: 'diving', label: 'Diving' },
  { value: 'drones', label: 'Drones' },

  { value: 'electrical-tools', label: 'Electrical Tools' },
  { value: 'football', label: 'Football' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'golf', label: 'Golf' },
  { value: 'home-appliances', label: 'Home Appliances' },
  { value: 'hunting', label: 'Hunting' },
  { value: 'jewelry', label: 'Jewelry' },
  { value: 'ladders', label: 'Ladders' },
  { value: 'laptops', label: 'Laptops' },
  { value: 'lighting', label: 'Lighting' },
  { value: 'books', label: 'Books' },
  { value: 'shops', label: 'Shops' },
  { value: 'houses', label: 'Houses' },
  { value: 'mechanical-tools', label: 'Mechanical Tools' },

  { value: 'motorcycles', label: 'Motorcycles' },
  { value: 'gym', label: 'Gym' },
  { value: 'musical', label: 'Musical' },

  { value: 'power-tools', label: 'Power Tools' },
  { value: 'pressure-washers', label: 'Pressure Washers' },
  { value: 'printers', label: 'Printers' },
  { value: 'riads', label: 'Riads' },
  { value: 'routers', label: 'Routers' },
  { value: 'scooters', label: 'Scooters' },
  { value: 'sound-systems', label: 'Sound Systems' },
  { value: 'surf', label: 'Surf' },
  { value: 'tablets', label: 'Tablets' },
  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'tents', label: 'Tents' },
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





export default function HomeViewType({listingData, params, }) {



  const searchParams = useSearchParams();
  const router = useRouter();




  const {t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const { city, type, category } = params;



  const getsearchKeyword = searchParams.get('searchKeyword');



  const [currentPage, setCurrentPage] = useState(1);

  const [favorites, setFavorites] = useState([]);




  const { selectedCategory, handleCategoryClick } = useContext(AuthContext);


      // build initial filter state
      const initialState = {
        ...defaultState,
        ...(stateOverrides[category] || {}),
      };
      const filters = useSetState(initialState);

      // pick UI options
      const opts = categoryFilterOptions[category] || categoryFilterOptions.default;



    const { data: homeData, isLoading: isHomeLoading, error: homeError } = useQuery({
      queryKey: ['searchhome', city, category, type, getsearchKeyword, currentPage],
      queryFn: () => CrudService.getSearchType(city, category, type, getsearchKeyword, currentPage),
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





  // const { searchResults, searchLoading } = useSearchProducts(debouncedQuery);
  const dataFiltered = applyFilter({ inputData: InitialListings, filters, sortBy });


  const canReset =

    filters.state.rating !== '' ||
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
    let newPath = `/en/${location}`;
    if (searchCategories) {


      const singular = seoCategoryMap[searchCategories] || searchCategories;
      newPath += `/${singular}-rentals`;
    }

    // Only add the searchKeyword if it's provided
    const searchQuery = searchKeyword ? `?searchKeyword=${searchKeyword}` : '';

    // Navigate to the new URL with router.push
    router.push(`${newPath}${searchQuery}`);
  }, [router]);



  return (
    <>

      <Box sx={{ position: 'relative' }}>









                <ServicesHero categoryy={category}

                      htitle={`${category.charAt(0).toUpperCase()}${category.slice(1)} in ${city}`}

                      resultsCount={canReset ? dataFiltered.length : homeData?.pagination?.total ?? 0}
                      totalCount={homeData?.pagination?.total ?? 0}
                />



                {city === 'morocco' && (


                      <Container

                      maxWidth={false}

                      sx={{
                        mb: { xs: 18, md: 16 },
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
                                initialCategory={category}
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




                )}





      </Box>

      <Container
        maxWidth={false}
        sx={{
          position: 'relative',
          zIndex: 1,
          borderRadius: '20px',

          mt: { xs: -10,

            md: city === 'morocco' ? -8 : -20,


          },

          paddingLeft: {xs: '8px', lg: '50px' },
          paddingRight: {xs: '8px', lg: '50px' },
          backgroundColor: 'white',
        }}
      >





                  {city !== 'morocco' ? (


                  <>

                    <Stack direction="row" justifyContent="space-between" sx={{ py: 5 }}>

                          <Stack direction="row" alignItems="center" spacing={2}>
                            <ProductFilters
                              filters={filters}
                              canReset={canReset}
                              open={openFilters.value}
                              onOpen={openFilters.onTrue}
                              onClose={openFilters.onFalse}
                              options={opts}
                            />

                          </Stack>


                          <Stack alignItems="flex-end" spacing={2}>
                            <ProductSort sort={sortBy} onSort={handleSortBy} sortOptions={PRODUCT_SORT_OPTIONS} />
                          </Stack>
                    </Stack>


                    <Stack direction="row" justifyContent="space-between" >
                      <Stack spacing={2.5} sx={{ mb: 2 }}>
                        {canReset && renderResults}
                      </Stack>


                    </Stack>

                    {!isLoading  && (notFound || productsEmpty) && renderNotFound}
                  </>

                  ) : (
                    <Stack sx={{ py: 4 }} />
                  )}




        <ListingList tours={dataFiltered} loading={isLoading} favorites={favorites} onFavoriteToggle={handleFavoriteToggle}

          pagination={homeData?.pagination}
          onPageChange={setCurrentPage}

        />


        <Stack sx={{ my: 5 }} />







      </Container>




    </>
  );
}

HomeViewType.propTypes = {

      listingData: PropTypes.object.isRequired,

  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,



};





function applyFilter({ inputData, filters, sortBy }) {


  const {
    // general filters
    priceRange = { start: 0, end: 0 },
    rating     = '',
    // cars-specific filters
    model       = '',
    transmission = '',
    fuelType     = '',
    doors        = '',
    seats        = '',

  } = filters.state;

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


  // ─── Model (free-text contains) ────────────────────────────
  if (model) {
    const lower = model.toLowerCase();
    inputData = inputData.filter(item =>
      item.attributes.model?.toLowerCase().includes(lower)
    );
  }

  // ─── Transmission (exact match) ────────────────────────────
  if (transmission) {
    inputData = inputData.filter(item =>
      item.attributes.transmission === transmission
    );
  }

  // ─── Fuel Type (exact match) ───────────────────────────────
  if (fuelType) {
    inputData = inputData.filter(item =>
      item.attributes.fuelType === fuelType
    );
  }

  // ─── Number of Doors (exact match) ────────────────────────
  if (doors) {
    inputData = inputData.filter(item =>
      String(item.attributes.doors) === String(doors)
    );
  }

  // ─── Seats (exact match) ───────────────────────────────────
  if (seats) {
    inputData = inputData.filter(item =>
      String(item.attributes.seats) === String(seats)
    );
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






