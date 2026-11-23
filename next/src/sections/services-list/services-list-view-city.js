'use client';

import { formatLabel, inCityFr } from 'src/utils/listing-seo';
import { useContext, useState, useEffect, useCallback, useMemo  } from 'react';

import PropTypes from 'prop-types';



import Container from '@mui/material/Container';
import { useSetState } from 'src/hooks/use-set-state';
import { orderBy } from 'src/utils/helper';

import { useBoolean } from 'src/hooks/use-boolean';
import { useTranslate } from 'src/locales/use-locales';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import { paths as getPaths } from 'src/routes/paths';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'src/routes/hooks';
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
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical-repairs', label: 'Electrical Repairs' },
  { value: 'cleaning', label: 'Cleaning Services' },
  { value: 'carpentry', label: 'Carpentry' },
  { value: 'painting', label: 'Painting Services' },
  { value: 'roofing', label: 'Roofing' },
  { value: 'landscaping', label: 'Landscaping' },
  { value: 'home-renovation', label: 'Home Renovation' },
  { value: 'air-conditioning', label: 'Air Conditioning Services' },
  { value: 'pest-control', label: 'Pest Control' },
  { value: 'handyman', label: 'Handyman Services' },
  { value: 'moving-services', label: 'Moving Services' },
  { value: 'furniture-assembly', label: 'Furniture Assembly' },
  { value: 'appliance-repair', label: 'Appliance Repair' },
  { value: 'gardening', label: 'Gardening' },
  { value: 'security-services', label: 'Security Services' },
  { value: 'interior-design', label: 'Interior Design' },
  { value: 'home-inspection', label: 'Home Inspection' },
  { value: 'window-cleaning', label: 'Window Cleaning' },
  { value: 'flooring', label: 'Flooring Installation' },
  { value: 'event-planning', label: 'Event Planning' },
  { value: 'wedding-planning', label: 'Wedding Planning' },
  { value: 'catering', label: 'Catering' },
  { value: 'personal-training', label: 'Personal Training' },
  { value: 'massage-therapy', label: 'Massage Therapy' },
  { value: 'beauty-services', label: 'Beauty Services' },
  { value: 'childcare', label: 'Childcare' },
  { value: 'elderly-care', label: 'Elderly Care' },
  { value: 'dog-walking', label: 'Dog Walking' },
  { value: 'pet-grooming', label: 'Pet Grooming' },
  { value: 'auto-repair', label: 'Auto Repair' },
  { value: 'car-wash', label: 'Car Wash' },
  { value: 'taxi-services', label: 'Taxi Services' },
  { value: 'tutoring', label: 'Tutoring' },
  { value: 'language-classes', label: 'Language Classes' },
  { value: 'music-lessons', label: 'Music Lessons' },

  { value: 'videography', label: 'Videography' },
  { value: 'graphic-design', label: 'Graphic Design' },
  { value: 'web-development', label: 'Web Development' },
  { value: 'seo-services', label: 'SEO Services' },
  { value: 'digital-marketing', label: 'Digital Marketing' },
  { value: 'content-writing', label: 'Content Writing' },
  { value: 'translation', label: 'Translation Services' },
  { value: 'legal-consulting', label: 'Legal Consulting' },
  { value: 'financial-planning', label: 'Financial Planning' },
  { value: 'tax-preparation', label: 'Tax Preparation' },
  { value: 'insurance-services', label: 'Insurance Services' },
  { value: 'travel-agency', label: 'Travel Agency' }
];



const keywordCategoryMap = {


};

const PRODUCT_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'featured', label: 'Featured' },

  { value: 'priceDesc', label: 'Price: High - Low' },
  { value: 'priceAsc', label: 'Price: Low - High' },
];




export default function ServicesListViewCity({ listingData, params, heroTitle }) {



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
      ...(stateOverrides.services || {}),
    };
    const filters = useSetState(initialState);

    // pick UI options
    const opts = categoryFilterOptions.services || categoryFilterOptions.default;




  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['services', city, getsearchKeyword, currentPage, isLoggedIn],
    queryFn: () => CrudService.getSearchServiceCity(city, getsearchKeyword, currentPage),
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
    <SectionEmptyState title={translate('No services listed yet')} keyword={getsearchKeyword} allLabel={translate('See all services')} />
  );






  const handleSearch = useCallback((routeparams) => {
    const { searchLocation, searchCategories, searchKeyword } = routeparams;

    // Use "morocco" as the default if searchLocation is empty
    const location = searchLocation || "morocco";

    // Construct the base URL path
    let newPath = `${paths.services.list}/${location}`;
    if (searchCategories) {
      newPath += `/${searchCategories}`;
    }

    // Only add the searchKeyword if it's provided
    const searchQuery = searchKeyword ? `?searchKeyword=${searchKeyword}` : '';

    // Navigate to the new URL with router.push
    router.push(`${newPath}${searchQuery}`);
  }, [router, paths.services.list]);








  return (


    <>
      {searchKeywordReader}



            <Box sx={{ position: 'relative' }}>







                <ServicesHero h1Title={heroTitle} categoryy="services" htitle={currentLang.value === 'fr' ? `Services ${inCityFr(city)}` : `Services in ${formatLabel(city)}`}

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













                        <Stack direction="row" justifyContent="space-between" sx={{ py: 5  }}>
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

ServicesListViewCity.propTypes = {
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
