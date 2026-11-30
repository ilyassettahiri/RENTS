'use client';

import { CATEGORIES, PLURAL_TO_SINGULAR, formatLabel, inCityFr, onlyListedCategories } from 'src/utils/listing-seo';
import { useState, useEffect, useCallback, useContext, useMemo } from "react";


import PropTypes from 'prop-types';

import { useTranslation } from 'react-i18next';

import { AuthContext } from 'src/context/AuthContextProvider';
import { useRouter } from 'src/routes/hooks';
import { useSearchKeyword } from 'src/hooks/use-search-keyword';
import { useQuery } from '@tanstack/react-query';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import CrudService from "src/services/cruds-service";
import Stack from '@mui/material/Stack';


import ServiceSearch from 'src/sections/components/services/filters/services-search';

import SectionEmptyState from 'src/sections/components/listings/list/section-empty-state';








import FilteredListings from 'src/sections/components/listings/filtered-listings';


import ServicesHero from 'src/sections/services-list/services-hero';





import { rentalSuggestions, isRentalSuggestion, sectionSearchHref } from 'src/utils/search-suggestions';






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












  // Cities with listings in this category (city filter on the Morocco pages)
  const cityOptions = useMemo(
    () =>
      Object.entries(listedCategories?.byCity || {})
        .filter(([, cats]) => (cats || []).includes(category))
        .map(([slug]) => ({ value: slug, label: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [listedCategories, category]
  );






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

                      resultsCount={homeData?.pagination?.total ?? 0}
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


            {/* Filters, sort and list: the shared block (filtered-listings.js), same as the stores,
                activities, tours, services and city pages. Filters are kept in the page address. */}
            <FilteredListings
              listings={InitialListings}
              loading={isLoading}
              pagination={homeData?.pagination}
              onPageChange={setCurrentPage}
              fetchPage={(page) => CrudService.getSearchCategory(city, category, getsearchKeyword, page)}
              queryKey={['searchcategory-filters', city, category, getsearchKeyword, isLoggedIn]}
              showCity={city === 'morocco'}
              cityOptions={cityOptions}
              emptyState={
                getsearchKeyword ? (
                  <SectionEmptyState
                    title={t('No rentals match "{{keyword}}"', { keyword: getsearchKeyword, interpolation: { escapeValue: false } })}
                    description={t('Try another word, or choose one of these popular rentals:')}
                  />
                ) : (
                  <SectionEmptyState />
                )
              }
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



