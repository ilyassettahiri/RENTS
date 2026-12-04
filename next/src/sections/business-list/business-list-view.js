'use client';

import PropTypes from 'prop-types';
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
import { alpha } from '@mui/material/styles';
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
import { useTranslate } from 'src/locales/use-locales';

import BusinessList from '../components/business/list/business-list';

// ----------------------------------------------------------------------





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
  { value: 'excursions', label: 'Excursions' },
  { value: 'tours', label: 'Tours' },
  { value: 'caravans', label: 'Caravans' },

  { value: 'services', label: 'Services' },
  { value: 'activities', label: 'Activities' },

















];




const keywordCategoryMap = {


};

const VIEW_OPTIONS = [
  { value: 'list', icon: <Iconify icon="carbon:list-boxes" /> },
  { value: 'grid', icon: <Iconify icon="carbon:grid" /> },
];



// "Most saved" (default): companies travellers save most first (API attribute saves), then the
// newest. It replaced "Featured", which sorted by a field the API never sent (totalSold).
const PRODUCT_SORT_OPTIONS = [
  { value: 'popular', label: 'Most saved' },
  { value: 'newest', label: 'Newest' },


];






export default function BusinessListView({ heroTitle, initialStores }) {
  const { t } = useTranslate();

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
    // First page without filters: the page already loaded it on the server (same request). Shown at
    // once, so the server HTML says "2 résultats" and shows the stores instead of "0 résultats".
    initialData: currentPage === 1 && Object.keys(searchParamsState).length === 0 ? initialStores || undefined : undefined,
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









  const [sortBy, setSortBy] = useState('popular');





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

  // Offer only the categories some company on the list has (all 15 were listed, most empty).
  const availableCategories = useMemo(() => {
    const found = new Set();
    business.forEach((item) => {
      Object.entries(item.attributes?.listingCategories || {}).forEach(([key, n]) => n > 0 && found.add(key));
      if (item.attributes?.category) found.add(item.attributes.category);
    });
    return [...found];
  }, [business]);

  const canReset =


     filters.state.rating   !== '' ||
     filters.state.category !== 'all';

    const notFound = !dataFiltered.length && canReset;
  // Phone filter panel: active filters on the "Filters" button, live count on its bottom button
  const activeFilters = [filters.state.rating !== '', filters.state.category !== 'all'].filter(Boolean).length;
  const resultLabel = dataFiltered.length ? t('showCompanies', { count: dataFiltered.length }) : t('showCompaniesNone');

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







                        <ServicesHero h1Title={heroTitle} categoryy="stores" htitle={t('Stores in morocco')}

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








                      <Stack sx={{ my: { xs: 1.5, md: 4 } }} />



                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{ pb: 4 }}
                      >
                        {/* Left group: Filters + Count */}
                        <Stack direction="row" alignItems="center">
                          {/* Same button as on the rental lists (it was solid blue here only); the
                              border darkens when a filter is on */}
                          <Button
                            color="inherit"
                            variant="outlined"
                            startIcon={<Iconify icon="solar:filter-bold-duotone" width={18} />}
                            onClick={mobileOpen.onTrue}
                            sx={{
                              display: { xs: 'flex', md: 'none' },
                              borderRadius: '10px',
                              borderColor: (theme) => (activeFilters ? theme.palette.text.primary : alpha(theme.palette.grey[500], 0.2)),
                              fontWeight: 600,
                              flexShrink: 0,
                            }}
                          >
                            {t('Filters')}
                            {activeFilters > 0 && ` (${activeFilters})`}
                          </Button>
                          <Typography

                            sx={{
                              display: { xs: 'none', sm: 'block' }
                            }}
                          >
                            {t('Filter by:')}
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
                              availableCategories={availableCategories}
                              resultLabel={resultLabel}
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
  if (sortBy === 'popular') {
    inputData = orderBy(
      inputData,
      [(item) => Number(item.attributes?.saves) || 0, (item) => new Date(item.attributes?.created_at)],
      ['desc', 'desc']
    );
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
      // Was product.totalRatings, which the API doesn't send: any rating hid every company.
      return (Number(product.attributes?.averageRating) || 0) >= convertRating(rating);
    });
  }

  // Category from the filter panel: companies with at least one listing in it. It was never
  // applied, so picking "Voitures" still showed every company.
  if (category && category !== 'all') {
    inputData = inputData.filter(
      (product) =>
        Number(product.attributes?.listingCategories?.[category]) > 0 || product.attributes?.category === category
    );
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

BusinessListView.propTypes = {
  heroTitle: PropTypes.string,
  initialStores: PropTypes.object,
};
