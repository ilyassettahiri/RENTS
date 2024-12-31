'use client';

import { useState, useEffect, useCallback, useMemo  } from "react";
import CrudService from "src/services/cruds-service";
import { useSetState } from 'src/hooks/use-set-state';
import { orderBy } from 'src/utils/helper';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import { useBoolean } from 'src/hooks/use-boolean';
import { useDebounce } from 'src/hooks/use-debounce';
import { useTranslation } from 'react-i18next';
import { paths as getPaths } from 'src/routes/paths';

import { useQuery } from '@tanstack/react-query';
import ServiceSearchSkeleton from 'src/sections/components/services/filters/services-search-skeleton';

import ServiceSearch from 'src/sections/components/services/filters/services-search';
import Iconify from 'src/components/iconify';

import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';

import { ProductSort } from 'src/sections/home/product-sort';
import ProductFiltersSkeleton from 'src/sections/business-list/product-filters-skeleton';

import  ProductFilters  from 'src/sections/store/product/filters/product-filters';

import { ProductFiltersResult } from 'src/sections/home/product-filters-result';

import { EmptyContent } from 'src/components/empty-content';

import BusinessList from '../components/business/list/business-list';

// ----------------------------------------------------------------------

const categories = [
  { value: 'apartments', label: 'Apartments' },
  { value: 'cars', label: 'Cars' },
  { value: 'offices', label: 'Offices' },
  { value: 'activities', label: 'Activities' },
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
  { value: 'eclairage', label: 'Eclairage' },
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
  { value: 'mobilier', label: 'Mobilier' },
  { value: 'motorcycles', label: 'Motorcycles' },
  { value: 'gym', label: 'Gym' },
  { value: 'musical', label: 'Musical' },
  { value: 'photography', label: 'Photography' },
  { value: 'power-tools', label: 'Power Tools' },
  { value: 'pressure-washers', label: 'Pressure Washers' },
  { value: 'printers', label: 'Printers' },
  { value: 'riads', label: 'Riads' },
  { value: 'routers', label: 'Routers' },
  { value: 'scooters', label: 'Scooters' },
  { value: 'services', label: 'Services' },
  { value: 'sound-systems', label: 'Sound Systems' },
  { value: 'surf', label: 'Surf' },
  { value: 'tablets', label: 'Tablets' },
  { value: 'airport-taxis', label: 'Airport Taxis' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'tents', label: 'Tents' },
  { value: 'billiard', label: 'Billiard' }
];




const keywordCategoryMap = {


};

const VIEW_OPTIONS = [
  { value: 'list', icon: <Iconify icon="carbon:list-boxes" /> },
  { value: 'grid', icon: <Iconify icon="carbon:grid" /> },
];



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




export default function BusinessListView() {
  const mobileOpen = useBoolean();


  const { i18n } = useTranslation();


  const paths = useMemo(() => getPaths(i18n.language), [i18n.language]);


  const [favorites, setFavorites] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');

  const debouncedQuery = useDebounce(searchQuery);

  const [searchParamsState, setSearchParamsState] = useState({});



  // Query for initial services
  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['business'],
    queryFn: () => CrudService.getBusiness(),
    onError: (error) => {
      console.error('Failed to fetch initial business:', error);
    },
  });








  useEffect(() => {
    if (initialData?.favorites) {
      setFavorites(initialData.favorites);
    }
  }, [initialData]);





  const business = useMemo(() => initialData?.data || [], [initialData]);
  const isLoading = isInitialLoading;


  const memoizedValue = useMemo(() => ({
    business,
    favorites,
    businessLoading: isInitialLoading,
    businessError:  initialError,
    businessFetching: isLoading,
    businessEmpty: !isInitialLoading && !(business.length),
  }), [ isLoading, isInitialLoading, initialError, business, favorites]);







  const handleFavoriteToggle = useCallback((id, isFavorite) => {
    setFavorites(prevFavorites =>
      isFavorite ? [...prevFavorites, id] : prevFavorites.filter(favId => favId !== id)
    );
  }, []);









  const [sortBy, setSortBy] = useState('newest');



  const filters = useSetState({
    gender: [],

    rating: '',
    category: 'all',

    priceRange: { start: 0, end: 0 },

  });

  // const { searchResults, searchLoading } = useSearchProducts(debouncedQuery);
  const dataFiltered = useMemo(() =>
    applyFilter({ inputData: business, filters: filters.state, sortBy, searchParams: searchParamsState })
  , [business, filters.state, sortBy, searchParamsState]);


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

  const handleSearch = useCallback((params) => {
    console.log('Search Parameters:', params); // Log the search parameters

    setSearchParamsState(params);
  }, []);

  const productsEmpty = !business.length;



  const renderResults = (
    <ProductFiltersResult filters={filters} totalResults={dataFiltered.length} />
  );

  const renderNotFound = <EmptyContent filled sx={{ py: 10 }} />;









  return (
    <Container
      maxWidth={false}
      sx={{
        mt: { xs: 10, md: 7 },


        paddingLeft: { lg: '50px' },
        paddingRight: { lg: '50px' },
      }}
    >



                    {isLoading ? (
                      <ServiceSearchSkeleton />
                    ) : (
                      <ServiceSearch
                      colorr="black"
                      categories={categories}
                      keywordCategoryMap={keywordCategoryMap}

                      onSearch={handleSearch}
                      sx={{
                        color: { md: 'common.white' },
                        placeholderColor: '#919EAB',
                        bgcolor: (theme) => ({

                          md: theme.palette.common.white, // Adjusted as `alpha` was not defined
                        }),
                      }}
                    />
                    )}



      <Stack  sx={{  my: { xs: 10, md: 3 }, }}/>


      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"

        sx={{ pb: 4 , }}

      >
        <Button
          color="primary"
          variant="contained"
          startIcon={<Iconify icon="carbon:filter" width={18} />}
          onClick={mobileOpen.onTrue}
          sx={{ display: { md: 'none' } }}
        >
          Filters
        </Button>

        <Stack/>

        <Stack
          direction={{
            xs: 'column-reverse',
            md: 'row',
          }}

        >



            <Stack direction="row" alignItems="center" justifyContent="space-between" >


              <ProductSort  sort={sortBy} onSort={handleSortBy} sortOptions={PRODUCT_SORT_OPTIONS} />

            </Stack>





        </Stack>
      </Stack>



      <Stack direction={{ xs: 'column', md: 'row' }}>



          {isLoading ? (
              <ProductFiltersSkeleton />
          ) : (
            <ProductFilters
              filters={filters}
              canReset={canReset}
              open={mobileOpen.value}
              onClose={mobileOpen.onFalse}
              options={{
                ratings: PRODUCT_RATING_OPTIONS,
                genders: PRODUCT_GENDER_OPTIONS,
                categories: ['all', ...PRODUCT_CATEGORY_OPTIONS],
              }}
            />

          )}


        <Box
          sx={{
            flexGrow: 1,
            pl: { md: 8 },
            width: { md: `calc(100% - ${280}px)` },
          }}
        >

            <Stack direction="row" justifyContent="space-between" >
                <Stack spacing={2.5} sx={{ mb: 2 }}>
                      {canReset && renderResults}
                </Stack>
            </Stack>


            {!isLoading  && (notFound || productsEmpty) && renderNotFound}


          <BusinessList businesses={dataFiltered} loading={isLoading} favorites={favorites} onFavoriteToggle={handleFavoriteToggle}/>
        </Box>
      </Stack>
    </Container>
  );
}






function applyFilter({ inputData, filters, sortBy, searchParams }) {


  const { gender, category, priceRange, rating } = filters;
  const { searchLocation, searchCategories, searchKeyword } = searchParams;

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


   // Filter by location
   if (searchLocation) {
    inputData = inputData.filter((product) =>
      product.attributes.city.includes(searchLocation)
    );
  }

  // Filter by category
  if (searchCategories) {
    inputData = inputData.filter((product) =>
      product.attributes.category === searchCategories
    );
  }

  // Filter by keyword (title or description)
  if (searchKeyword) {
    inputData = inputData.filter((product) => {
      const name = product.attributes.name.toLowerCase();
      const description = product.attributes.description.toLowerCase();
      return name.includes(searchKeyword.toLowerCase()) || description.includes(searchKeyword.toLowerCase());
    });
  }


  return inputData;
}


