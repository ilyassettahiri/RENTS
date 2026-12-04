'use client';

import { onlyListedCategories } from 'src/utils/listing-seo';
import { useState, useEffect, useCallback, useContext, useMemo } from "react";



import PropTypes from 'prop-types';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';
import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';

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
import Button from '@mui/material/Button';


import ServiceSearch from 'src/sections/components/services/filters/services-search';

import { EmptyContent } from 'src/components/empty-content';







import { ProductFiltersResult } from 'src/sections/home/product-filters-result';

import { rentalSuggestions, isRentalSuggestion, sectionSearchHref } from 'src/utils/search-suggestions';
import HomeHero from './home-hero';



import FilteredListings from '../components/listings/filtered-listings';
import SectionEmptyState from '../components/listings/list/section-empty-state';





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









export default function HomeViewCity({ listingData, params, heroTitle, listedCategories }) {




  const [getsearchKeyword, searchKeywordReader] = useSearchKeyword();
  // Cached pages carry no favourites: logged-in users reload the listings with their login.
  const { isAuthenticated: isLoggedIn } = useContext(AuthContext);
  const router = useRouter();





  const {t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const { city } = params;

  // Category buttons: only those with listings in this city (all cities for "morocco").

  // The search box can switch city, so it offers every category listed somewhere.

  const cityCategories = onlyListedCategories(

    categories,

    (city !== 'morocco' && listedCategories?.byCity?.[city]) || listedCategories?.all

  );

  const searchBoxCategories = onlyListedCategories(categories, listedCategories?.all);




  const [currentPage, setCurrentPage] = useState(1);

  const [favorites, setFavorites] = useState([]);




  const { selectedCategory, handleCategoryClick } = useContext(AuthContext);




  const { data: homeData, isLoading: isHomeLoading, error: homeError } = useQuery({
    queryKey: ['searchhome', city, getsearchKeyword, currentPage, isLoggedIn],
    queryFn: () => CrudService.getSearchCity(city, getsearchKeyword, currentPage),
    // Use SSR-fetched listingData as the initial data for page 1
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

    // Activities, tours and luggage storage are their own pages (not rental categories)
    const sectionHref = sectionSearchHref({
      suggestion: searchKeyword,
      location: searchLocation,
      lang: paths.home.slice(1),
    });
    if (sectionHref) {
      router.push(sectionHref);
      return;
    }

    // Use "morocco" as the default if searchLocation is empty
    const location = searchLocation || "morocco";

    // Construct the base URL path
    let newPath = `${paths.home}/${location}`;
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
  }, [router, paths.home]);




  return (
    <>
      {searchKeywordReader}

      <Box sx={{ position: 'relative' }}>




            {/* Scooters lead (the main rentals); the villa cover and "Villas" tab came first before */}
            <HomeHero tours={cityCategories} categoryy="motorcycles" city={city} title={heroTitle} />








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
                    categories={searchBoxCategories}
                    initialLocation={city}

                    initialKeyword={getsearchKeyword}
                    keywordCategoryMap={rentalSuggestions(currentLang?.value)}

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

        <Stack sx={{ py: { xs: 1.5, md: 4 } }} />

        {/* A search looked like the normal page (no "results for", no way back), and no match
            showed an empty area. */}
        {getsearchKeyword && (
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={1}
            sx={{ mb: 4 }}
          >
            <Typography variant="h6" component="p">
              {t('Results for "{{keyword}}"', { keyword: getsearchKeyword, interpolation: { escapeValue: false } })}
              {!isLoading && homeData?.pagination?.total != null && (
                <Typography component="span" variant="body2" sx={{ color: 'text.secondary', ml: 1 }}>
                  · {homeData.pagination.total === 1
                    ? t('1 rental')
                    : t('{{count}} rentals', { count: homeData.pagination.total })}
                </Typography>
              )}
            </Typography>
            <Button
              variant="outlined"
              size="small"
              onClick={() => router.push(`${paths.home}/${city}`)}
              sx={{ textTransform: 'none' }}
            >
              {t('Clear search')}
            </Button>
          </Stack>
        )}

        {/* Filters (category, price, rating, my saved), sort and list: same as the stores page */}
        <FilteredListings
          listings={InitialListings}
          loading={isLoading}
          fetchPage={(page) => CrudService.getSearchCity(city, getsearchKeyword, page)}
          queryKey={['searchcity-filters', city, getsearchKeyword, isLoggedIn]}
          showCategory
          // Not services, jobs, restaurants: the city search leaves them out (SearchController)
          categoryOptions={((city !== 'morocco' && listedCategories?.byCity?.[city]) || listedCategories?.all || []).filter(
            (value) => !['services', 'jobs', 'restaurants'].includes(value)
          )}
          emptyState={
            getsearchKeyword ? (
              <SectionEmptyState
                title={t('No rentals match "{{keyword}}"', { keyword: getsearchKeyword, interpolation: { escapeValue: false } })}
                description={t('Try another word, or choose one of these popular rentals:')}
              />
            ) : null
          }

          pagination={homeData?.pagination}
          onPageChange={setCurrentPage}
        />


        <Stack sx={{ my: 5 }} />







      </Container>




    </>
  );
}


HomeViewCity.propTypes = {
  listedCategories: PropTypes.shape({
    all: PropTypes.arrayOf(PropTypes.string),
    byCity: PropTypes.object,
  }),
  heroTitle: PropTypes.string,
  listingData: PropTypes.object.isRequired,

  params: PropTypes.shape({
    city: PropTypes.string.isRequired,

  }).isRequired,



};






