'use client';

import { CATEGORIES, PLURAL_TO_SINGULAR, formatLabel, inCityFr, onlyListedCategories } from 'src/utils/listing-seo';
import { useState, useEffect, useCallback, useContext, useMemo } from "react";


import PropTypes from 'prop-types';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';
import { useTranslation } from 'react-i18next';

import { AuthContext } from 'src/context/AuthContextProvider';
import { orderBy } from 'src/utils/helper';
import { useRouter } from 'src/routes/hooks';
import { useSearchKeyword } from 'src/hooks/use-search-keyword';
import { useQuery } from '@tanstack/react-query';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Container from '@mui/material/Container';
import CrudService from "src/services/cruds-service";
import Stack from '@mui/material/Stack';


import ServiceSearch from 'src/sections/components/services/filters/services-search';

import Button from '@mui/material/Button';
import { EmptyContent } from 'src/components/empty-content';
import SectionEmptyState from 'src/sections/components/listings/list/section-empty-state';



import {
  defaultState,
  stateOverrides,
  categoryFilterOptions
} from 'src/sections/home/categoryFilters';


import { ProductSort } from 'src/sections/home/product-sort';

import { ProductFilters } from 'src/sections/home/product-filters';

import { ProductFiltersResult } from 'src/sections/home/product-filters-result';

import ServicesHero from 'src/sections/services-list/services-hero';





import { rentalSuggestions, isRentalSuggestion, sectionSearchHref } from 'src/utils/search-suggestions';
import ListingList from '../components/listings/list/listings-list';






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













};







const PRODUCT_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'featured', label: 'Featured' },

  { value: 'priceDesc', label: 'Price: High - Low' },
  { value: 'priceAsc', label: 'Price: Low - High' },
];







export default function HomeViewCategory({ listingData, params, category, heroTitle, listedCategories }) {
  // Search box: only categories with listings, plus the one being viewed
  const searchBoxCategories = onlyListedCategories(categories, listedCategories?.all, category);





  const [getsearchKeyword, searchKeywordReader] = useSearchKeyword();
  // Cached pages carry no favourites: logged-in users reload the listings with their login.
  const { isAuthenticated: isLoggedIn } = useContext(AuthContext);
  const router = useRouter();


  const { t, i18n } = useTranslation();
  const currentLang = { value: i18n.language === 'fr' ? 'fr' : 'en' };

  const {city } = params;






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
      queryKey: ['searchhome', city, category, getsearchKeyword, currentPage, isLoggedIn],
      queryFn: () => CrudService.getSearchCategory(city, category, getsearchKeyword, currentPage),
      initialData: currentPage === 1 && !isLoggedIn && !getsearchKeyword ? listingData : undefined,
      // Keep showing the server's cards while the logged-in reload runs (no skeleton flash).
      placeholderData: currentPage === 1 ? listingData : undefined,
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





  const canReset =

    filters.state.rating !== '' ||
    filters.state.priceRange.start !== 0 || // Updated check
    filters.state.priceRange.end !== 0;   // Updated check

  // The API sends 16 listings per page, and filters / sorting ran on the loaded page only: with
  // 22 scooters, "price low to high" sorted the first 16 (the cheapest could be on page 2) and
  // "max 100 MAD" searched 16 of 22. While a filter or a sort is on, load every page (categories
  // are small: a few pages at most) and filter / sort them all, shown without server pagination.
  const lastPage = homeData?.pagination?.lastPage || 1;
  const filtering = canReset || sortBy !== 'newest';
  const { data: allPagesData } = useQuery({
    queryKey: ['searchhome-all', city, category, getsearchKeyword, isLoggedIn, lastPage],
    enabled: filtering && lastPage > 1,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const pages = await Promise.all(
        Array.from({ length: lastPage }, (_, index) =>
          CrudService.getSearchCategory(city, category, getsearchKeyword, index + 1)
        )
      );
      return {
        data: pages.flatMap((page) => page?.data || []),
        favorites: pages.flatMap((page) => (Array.isArray(page?.favorites) ? page.favorites : [])),
      };
    },
  });
  const allPages = filtering && lastPage > 1 ? allPagesData : null;

  useEffect(() => {
    if (allPagesData?.favorites?.length) {
      setFavorites((previous) => [...new Set([...(previous || []), ...allPagesData.favorites])]);
    }
  }, [allPagesData]);

  const dataFiltered = applyFilter({ inputData: allPages?.data || InitialListings, filters, sortBy });

    const notFound = !dataFiltered.length && canReset;

  const handleSortBy = useCallback((newValue) => {
    setSortBy(newValue);
  }, []);



  const productsEmpty = !InitialListings.length;



  const renderResults = (
    <ProductFiltersResult filters={filters} totalResults={dataFiltered.length} />
  );

  // Was "No data found" (English, also on French pages) with no way forward, whatever the cause.
  let renderNotFound;
  if (notFound) {
    // Filters (price, rating) exclude every listing: offer to clear them
    renderNotFound = (
      <EmptyContent
        filled
        sx={{ py: 10 }}
        title={t('No rentals match these filters')}
        action={
          <Button variant="contained" onClick={filters.onResetState} sx={{ mt: 2, textTransform: 'none' }}>
            {t('Clear Filters')}
          </Button>
        }
      />
    );
  } else if (getsearchKeyword) {
    renderNotFound = (
      <SectionEmptyState
        title={t('No rentals match "{{keyword}}"', { keyword: getsearchKeyword, interpolation: { escapeValue: false } })}
        description={t('Try another word, or choose one of these popular rentals:')}
      />
    );
  } else {
    renderNotFound = <SectionEmptyState />;
  }






  const handleSearch = useCallback((routeparams) => {
    const { searchLocation, searchCategories, searchKeyword } = routeparams;

    // Activities, tours and luggage storage are their own pages (not rental categories)
    const sectionHref = sectionSearchHref({
      suggestion: searchKeyword,
      location: searchLocation,
      lang: currentLang.value,
    });
    if (sectionHref) {
      router.push(sectionHref);
      return;
    }

    // Use "morocco" as the default if searchLocation is empty
    const location = searchLocation || "morocco";

    // Construct the base URL path
    // in the page's language (it always went to the English site)
    let newPath = `/${currentLang.value}/${location}`;
    if (searchCategories) {


      const singular = seoCategoryMap[searchCategories] || searchCategories;
      newPath += `/${singular}-rentals`;
    }

    // Only add the searchKeyword if it's provided: encoded ("&" or "#" broke the link), and not
    // for a picked suggestion, which is a category ("Car" must not filter titles)
    const searchQuery = searchKeyword && !isRentalSuggestion(searchKeyword)
      ? `?searchKeyword=${encodeURIComponent(searchKeyword)}`
      : '';

    // Navigate to the new URL with router.push
    router.push(`${newPath}${searchQuery}`);
  }, [router, currentLang.value]);




  return (
    <>
      {searchKeywordReader}

      <Box sx={{ position: 'relative' }}>







                <ServicesHero categoryy={category}
                      h1Title={heroTitle}

                      htitle={i18n.language === 'fr'
                        ? `${(CATEGORIES[PLURAL_TO_SINGULAR[category]]?.fr || category).replace(/^./, (c) => c.toUpperCase())} ${inCityFr(city)}`
                        : `${category.charAt(0).toUpperCase()}${category.slice(1)} in ${formatLabel(city)}`}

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
                                categories={searchBoxCategories}
                                initialLocation={city}
                                initialCategory={category}
                                initialKeyword={getsearchKeyword}
                                keywordCategoryMap={rentalSuggestions(currentLang?.value)}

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
                          resultCount={dataFiltered.length}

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

          pagination={allPages ? undefined : homeData?.pagination}
          onPageChange={setCurrentPage}
        />


        <Stack sx={{ my: 5 }} />








      </Container>




    </>
  );
}


HomeViewCategory.propTypes = {
  listedCategories: PropTypes.shape({
    all: PropTypes.arrayOf(PropTypes.string),
    byCity: PropTypes.object,
  }),
  heroTitle: PropTypes.string,

    listingData: PropTypes.object.isRequired,

  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,


    category: PropTypes.string.isRequired,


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






