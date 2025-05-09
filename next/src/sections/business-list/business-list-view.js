'use client';

import { useState, useEffect, useCallback, useMemo  } from "react";
import CrudService from "src/services/cruds-service";
import { useSetState } from 'src/hooks/use-set-state';
import { orderBy } from 'src/utils/helper';
import { useRouter, useSearchParams} from 'src/routes/hooks';
import Typography from '@mui/material/Typography';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import { useBoolean } from 'src/hooks/use-boolean';

import ServicesHero from 'src/sections/services-list/services-hero';

import { useQuery } from '@tanstack/react-query';

import ServiceSearch from 'src/sections/components/services/filters/services-search';
import Iconify from 'src/components/iconify';


import {
  categoryFilterOptions,
  defaultState
} from 'src/sections/business-list/storeFilters';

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
  { value: 'restaurants', label: 'Restaurants' },
  { value: 'motorcycles', label: 'Motorcycles' },
  { value: 'gym', label: 'Gym' },
  { value: 'musical', label: 'Musical' },
  { value: 'tours', label: 'Tours' },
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


];






export default function BusinessListView() {
  const mobileOpen = useBoolean();



  const [currentPage, setCurrentPage] = useState(1);




  const [favorites, setFavorites] = useState([]);



  const [searchParamsState, setSearchParamsState] = useState({});


  const storeCategory = searchParamsState.searchCategories || 'default';




  const storeKey = 'list';

  const filters = useSetState({

        ...defaultState[storeKey],
  });

  const opts = categoryFilterOptions[storeKey];


  // Query for initial services
  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['business' ,searchParamsState, currentPage],
    queryFn: () => CrudService.getSearchBusinessListings(searchParamsState, currentPage),
    onError: (error) => {
      console.error('Failed to fetch initial business:', error);
    },
    keepPreviousData: true,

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





  // const { searchResults, searchLoading } = useSearchProducts(debouncedQuery);
  const dataFiltered = useMemo(
    () =>
      applyFilter({
        inputData: business,
        filters,
        sortBy,
        searchParams: searchParamsState,
      }),
    [business, filters, sortBy, searchParamsState]
  );

  const canReset =


     filters.state.rating   !== '' ||
     filters.state.category !== 'all';

    const notFound = !dataFiltered.length && canReset;

  const handleSortBy = useCallback((newValue) => {
    setSortBy(newValue);
  }, []);



  const productsEmpty = !business.length;



  const renderResults = (
    <ProductFiltersResult filters={filters} totalResults={dataFiltered.length} />
  );

  const renderNotFound = <EmptyContent filled sx={{ py: 10 }} />;




  const handleSearch = useCallback((newSearchs) => {
    setSearchParamsState(newSearchs);

    setCurrentPage(1);
  }, []);




  return (



        <>




                    <Box sx={{ position: 'relative' }}>







                        <ServicesHero categoryy="stores" htitle="Stores in morocco"

                        resultsCount={initialData?.pagination?.total ?? 0}
                        totalCount={initialData?.pagination?.total ?? 0}

                        />







                        <Container

                        maxWidth={false}

                        sx={{
                        mb: { xs: 17, md: 16 },
                        mt: { xs: -20, },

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

                                categories={categories}
                                keywordCategoryMap={keywordCategoryMap}

                                onSearch={handleSearch}
                                sx={{
                                  color: { md: 'common.white' },

                                  colorr: "white",

                                  placeholderColor: {
                                    xs: '#919EAB',
                                    md: '#F4F6F8',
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

                        mt: { xs: -8, md: -12 },

                        paddingLeft: {xs: '8px', lg: '50px' },
                        paddingRight: {xs: '8px', lg: '50px' },
                        backgroundColor: 'white',
                      }}
                    >








                      <Stack  sx={{ my: 4 }}/>



                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{ pb: 4 }}
                      >
                        {/* Left group: Filters + Count */}
                        <Stack direction="row" alignItems="center">
                          <Button
                            color="primary"
                            variant="contained"
                            startIcon={<Iconify icon="carbon:filter" width={18} />}
                            onClick={mobileOpen.onTrue}
                            sx={{ display: { xs: 'flex', md: 'none' } }}
                          >
                            Filters
                          </Button>
                          <Typography

                            sx={{
                              display: { xs: 'none', sm: 'block' }
                            }}
                          >
                            Filter by:
                          </Typography>

                        </Stack>

                        {/* Right: Sort dropdown */}
                        <ProductSort sort={sortBy} onSort={handleSortBy} sortOptions={PRODUCT_SORT_OPTIONS} />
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
                              options={opts}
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


                          <BusinessList businesses={dataFiltered} loading={isLoading} favorites={favorites} onFavoriteToggle={handleFavoriteToggle}


                          pagination={initialData?.pagination}
                          onPageChange={setCurrentPage}

                          />
                        </Box>
                      </Stack>
                    </Container>



        </>
  );
}






function applyFilter({ inputData, filters, sortBy, searchParams }) {


  const {
    category,
    priceRange = { start: 0, end: 0 },
    rating = ''
  } = filters.state;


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


