'use client';

import { rentalSuggestions, sectionSearchCategories, sectionPageSearchHref } from 'src/utils/search-suggestions';
import { useListedCategories } from 'src/context/listed-categories';
import { useContext, useState, useEffect, useCallback, useMemo  } from 'react';
import Container from '@mui/material/Container';
import PropTypes from 'prop-types';

import { useTranslate } from 'src/locales/use-locales';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import { paths as getPaths } from 'src/routes/paths';
import { useQuery } from '@tanstack/react-query';

import { useRouter } from 'src/routes/hooks';
import { useSearchKeyword } from 'src/hooks/use-search-keyword';
import { AuthContext } from 'src/context/AuthContextProvider';

import CrudService from 'src/services/cruds-service';


import ServiceSearch from 'src/sections/components/services/filters/services-search';
import Stack from '@mui/material/Stack';


import ServicesHero from 'src/sections/services-list/services-hero';





// Cards render on the server so visitors and Google see the listings in the first HTML
// (before, ssr:false sent only 8 grey placeholder boxes). Same as the homepage and category pages.
import FilteredListings from 'src/sections/components/listings/filtered-listings';
import SectionEmptyState from 'src/sections/components/listings/list/section-empty-state';









export default function ActivitiesListView({ listingData, heroTitle }) {




  const router = useRouter();

  const [getsearchKeyword, searchKeywordReader] = useSearchKeyword();
  // Cached pages carry no favourites: logged-in users reload the listings with their login.
  const { isAuthenticated: isLoggedIn } = useContext(AuthContext);




    const { t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);
  const [currentPage, setCurrentPage] = useState(1);




  // Query for initial services
  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['activities' ,getsearchKeyword, currentPage, isLoggedIn],
    queryFn: () => CrudService.getSearchActivitieListings(getsearchKeyword, currentPage),
    initialData: currentPage === 1 && !isLoggedIn && !getsearchKeyword ? listingData : undefined,
    // Keep showing the server's cards while the logged-in reload runs (no skeleton flash).
    placeholderData: currentPage === 1 ? listingData : undefined,

    onError: (error) => {
      console.error('Failed to fetch initial Activities:', error);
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
  }), [ isLoading, isInitialLoading, initialError, services,]);











  // Search box: real sections and rental types (utils/search-suggestions.js); the template's
  // cuisine / home-service lists led to pages that don't exist
  const listedCategories = useListedCategories();
  const categories = useMemo(() => sectionSearchCategories(t, listedCategories), [t, listedCategories]);
  const keywordCategoryMap = rentalSuggestions(currentLang.value);
  const handleSearch = useCallback((routeparams) => {
    router.push(sectionPageSearchHref({ ...routeparams, lang: currentLang.value, currentSection: 'activities' }));
  }, [router, currentLang.value]);





  return (



    <>
      {searchKeywordReader}



            <Box sx={{ position: 'relative' }}>







                <ServicesHero h1Title={heroTitle} categoryy="activities" htitle={t('Activities in morocco')}

                resultsCount={initialData?.pagination?.total ?? 0}
                totalCount={initialData?.pagination?.total ?? 0}

                />







                <Container

                maxWidth={false}

                sx={{
                mb: { xs: 17, md: 16 },
                mt: { xs: -20, md: -10 },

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

                                      mt: { xs: -8, md: -8 },

                                      paddingLeft: {xs: '8px', lg: '50px' },
                                      paddingRight: {xs: '8px', lg: '50px' },
                                      backgroundColor: 'white',
                                    }}
              >


                        <Stack sx={{ py: { xs: 1.5, md: 4 } }} />

                        {/* The page H1 is rendered by app/(lang)/en|fr/activities/page.js */}



















                <FilteredListings
                listings={services}
                loading={isLoading}
                pagination={initialData?.pagination}
                onPageChange={setCurrentPage}
                fetchPage={(page) => CrudService.getSearchActivitieListings(getsearchKeyword, page)}
                queryKey={['activities', getsearchKeyword, isLoggedIn]}
                showCity
                emptyState={<SectionEmptyState title={t('No activities listed yet')} keyword={getsearchKeyword} allLabel={t('See all activities')} />}
              />
              </Container>


    </>
  );
}



ActivitiesListView.propTypes = {
  heroTitle: PropTypes.string,

  listingData: PropTypes.object.isRequired,



};


