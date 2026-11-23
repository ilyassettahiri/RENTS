'use client';

import { formatLabel, inCityFr } from 'src/utils/listing-seo';
import { useContext, useState, useEffect, useCallback, useMemo  } from 'react';

import PropTypes from 'prop-types';



import Container from '@mui/material/Container';
import { useSetState } from 'src/hooks/use-set-state';
import { orderBy } from 'src/utils/helper';

import { useBoolean } from 'src/hooks/use-boolean';
import { useTranslate } from 'src/locales/use-locales';

import { paths as getPaths } from 'src/routes/paths';
import { useQuery } from '@tanstack/react-query';
import { useRouter, usePathname } from 'src/routes/hooks';
import { useSearchKeyword } from 'src/hooks/use-search-keyword';
import { AuthContext } from 'src/context/AuthContextProvider';

import Typography from '@mui/material/Typography';

import CrudService from 'src/services/cruds-service';


import {
  defaultState,
  stateOverrides,
  categoryFilterOptions
} from 'src/sections/home/categoryFilters';


import ServiceSearch from 'src/sections/components/services/filters/services-search';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import { EmptyContent } from 'src/components/empty-content';

import { ProductSort } from 'src/sections/home/product-sort';

import { ProductFilters } from 'src/sections/home/product-filters';

import { ProductFiltersResult } from 'src/sections/home/product-filters-result';

import ServicesHero from 'src/sections/services-list/services-hero';








// Cards render on the server so visitors and Google see the listings in the first HTML
// (before, ssr:false sent only 8 grey placeholder boxes). Same as the homepage and category pages.
import ListingList from 'src/sections/components/listings/list/listings-list';
import Button from '@mui/material/Button';
import SectionEmptyState from 'src/sections/components/listings/list/section-empty-state';

const categories = [
  { value: 'moroccan', label: 'Moroccan' },

  { value: 'italian', label: 'Italian' },
  { value: 'chinese', label: 'Chinese' },
  { value: 'japanese', label: 'Japanese' },
  { value: 'indian', label: 'Indian' },
  { value: 'mexican', label: 'Mexican' },
  { value: 'american', label: 'American' },
  { value: 'thai', label: 'Thai' },
  { value: 'french', label: 'French' },
  { value: 'mediterranean', label: 'Mediterranean' },
  { value: 'steakhouse', label: 'Steakhouse' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'dessert', label: 'Dessert' },
  { value: 'cafe', label: 'Cafe' },
  { value: 'bar', label: 'Bar' },
  { value: 'pub', label: 'Pub' },
  { value: 'fast-food', label: 'Fast Food' },
];



const keywordCategoryMap = {


};

const PRODUCT_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'featured', label: 'Featured' },

  { value: 'priceDesc', label: 'Price: High - Low' },
  { value: 'priceAsc', label: 'Price: Low - High' },
];






export default function ActivitiesListViewCity({ listingData, params, heroTitle }) {



  const [getsearchKeyword, searchKeywordReader] = useSearchKeyword();
  // Cached pages carry no favourites: logged-in users reload the listings with their login.
  const { isAuthenticated: isLoggedIn } = useContext(AuthContext);
  const router = useRouter();


    const { currentLang, t: translate } = useTranslate();


  const paths = getPaths(currentLang.value);

  const { city } = params;


  const [currentPage, setCurrentPage] = useState(1);





    // build initial filter state
    const initialState = {
      ...defaultState,
      ...(stateOverrides.activities || {}),
    };
    const filters = useSetState(initialState);

    // pick UI options
    const opts = categoryFilterOptions.activities || categoryFilterOptions.default;



  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['activities', city, getsearchKeyword, currentPage, isLoggedIn],
    queryFn: () => CrudService.getSearchActivitieCity(city, getsearchKeyword, currentPage),
    initialData: currentPage === 1 && !isLoggedIn && !getsearchKeyword ? listingData : undefined,
    // Keep showing the server's cards while the logged-in reload runs (no skeleton flash).
    placeholderData: currentPage === 1 ? listingData : undefined,

    onError: (error) => {
      console.error('Failed to fetch Home:', error);
    },
  });












  const services = useMemo(() =>  initialData?.data || [], [initialData]);
  const isLoading = isInitialLoading ;



  const memoizedValue = useMemo(() => ({
    services,

    servicesLoading:  isInitialLoading,
    servicesError:  initialError,
    servicesFetching: isLoading,
    servicesEmpty: !isInitialLoading && !(services.length),
  }), [ isLoading, isInitialLoading, initialError, services, ]);
















  const openFilters = useBoolean();

  const [sortBy, setSortBy] = useState('newest');





  // const { searchResults, searchLoading } = useSearchProducts(debouncedQuery);
  const dataFiltered = applyFilter({ inputData: services, filters, sortBy });


  const canReset =

    filters.state.rating !== '' ||
    filters.state.priceRange.start !== 0 || // Updated check
    filters.state.priceRange.end !== 0;   // Updated check

    const notFound = !dataFiltered.length && canReset;

  const handleSortBy = useCallback((newValue) => {
    setSortBy(newValue);
  }, []);



  const productsEmpty = !services.length;



  const renderResults = (
    <ProductFiltersResult filters={filters} totalResults={dataFiltered.length} />
  );

  // "No data found" alone was a dead end: clear the filters, or suggest rentals when empty
  const renderNotFound = notFound ? (
    <EmptyContent
      filled
      sx={{ py: 10 }}
      title="No rentals match these filters"
      action={
        <Button variant="contained" onClick={filters.onResetState} sx={{ mt: 2, textTransform: 'none' }}>
          {translate('Clear Filters')}
        </Button>
      }
    />
  ) : (
    <SectionEmptyState title={translate('No activities listed yet')} keyword={getsearchKeyword} allLabel={translate('See all activities')} />
  );






  const handleSearch = useCallback((routeparams) => {
    const { searchLocation, searchCategories, searchKeyword } = routeparams;

    // Use "morocco" as the default if searchLocation is empty
    const location = searchLocation || "morocco";

    // Construct the base URL path
    let newPath = `${paths.activities.list}/${location}`;
    if (searchCategories) {
      newPath += `/${searchCategories}`;
    }

    // Only add the searchKeyword if it's provided
    const searchQuery = searchKeyword ? `?searchKeyword=${searchKeyword}` : '';

    // Navigate to the new URL with router.push
    router.push(`${newPath}${searchQuery}`);
  }, [router, paths.activities.list]);








  return (


    <>
      {searchKeywordReader}



            <Box sx={{ position: 'relative' }}>







                <ServicesHero h1Title={heroTitle} categoryy="activities" htitle={currentLang.value === 'fr' ? `Activités ${inCityFr(city)}` : `Activities in ${formatLabel(city)}`}

                resultsCount={canReset ? dataFiltered.length : initialData?.pagination?.total ?? 0}
                totalCount={initialData?.pagination?.total ?? 0}


                />






            </Box>





                  <Container
                                        maxWidth={false}
                                        sx={{
                                          position: 'relative',
                                          zIndex: 1,
                                          borderRadius: '20px',

                                          mt: { xs: -8, md: -20 },

                                          paddingLeft: {xs: '8px', lg: '50px' },
                                          paddingRight: {xs: '8px', lg: '50px' },
                                          backgroundColor: 'white',
                                        }}
                  >



















                    <Stack direction="row" justifyContent="space-between" sx={{ py: 5 }}>
                      {/* left side: filter button + counts */}
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <ProductFilters
                          filters={filters}
                          canReset={canReset}
                          open={openFilters.value}
                          onOpen={openFilters.onTrue}
                          onClose={openFilters.onFalse}
                          options={opts}
                          resultCount={dataFiltered.length}
                        />

                      </Stack>

                      {/* right side: sort dropdown */}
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








                    <ListingList tours={dataFiltered} loading={isLoading}

                    pagination={initialData?.pagination}
                        onPageChange={setCurrentPage}
                    />
                  </Container>

    </>

  );
}

ActivitiesListViewCity.propTypes = {
  heroTitle: PropTypes.string,

        listingData: PropTypes.object.isRequired,

  params: PropTypes.shape({
    city: PropTypes.string.isRequired,

  }).isRequired,




};




function applyFilter({ inputData, filters, sortBy }) {


  const {
    // general filters
    priceRange = { start: 0, end: 0 },
    rating     = '',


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



