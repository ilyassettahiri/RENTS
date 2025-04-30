'use client';

import { useState, useEffect, useCallback, useMemo  } from 'react';

import PropTypes from 'prop-types';


import Container from '@mui/material/Container';
import { useSetState } from 'src/hooks/use-set-state';
import { orderBy } from 'src/utils/helper';

import { useBoolean } from 'src/hooks/use-boolean';
import { useTranslate } from 'src/locales/use-locales';

import { paths as getPaths } from 'src/routes/paths';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams} from 'src/routes/hooks';
import Typography from '@mui/material/Typography';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';

import CrudService from 'src/services/cruds-service';


import ServiceSearch from 'src/sections/components/services/filters/services-search';
import Stack from '@mui/material/Stack';

import { EmptyContent } from 'src/components/empty-content';

import { ProductSort } from 'src/sections/home/product-sort';

import { ProductFilters } from 'src/sections/home/product-filters';

import { ProductFiltersResult } from 'src/sections/home/product-filters-result';

import ServicesHero from 'src/sections/services-list/services-hero';


import ServiceList from '../components/services/list/services-list';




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



const PRODUCT_GENDER_OPTIONS = [
  { label: 'Men', value: 'Men' },
  { label: 'Women', value: 'Women' },
  { label: 'Kids', value: 'Kids' },
];

const PRODUCT_RATING_OPTIONS = ['up4Star', 'up3Star', 'up2Star', 'up1Star'];

const PRODUCT_CATEGORY_OPTIONS = ['Shose', 'Apparel', 'Accessories'];

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

export default function ServicesListViewType({listingData, params, seoTitle , seoDescription }) {



  const searchParams = useSearchParams();
  const router = useRouter();



    const { currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const {city, type } = params;

  const getsearchKeyword = searchParams.get('searchKeyword');
  const [currentPage, setCurrentPage] = useState(1);

  const [favorites, setFavorites] = useState([]);



  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['services', city, type, getsearchKeyword, currentPage],
    queryFn: () => CrudService.getSearchServiceType(city, type, getsearchKeyword, currentPage),
    initialData: currentPage === 1 ? listingData : undefined,

    onError: (error) => {
      console.error('Failed to fetch Home:', error);
    },
  });






  useEffect(() => {
    if (initialData?.favorites) {
      setFavorites(initialData.favorites);
    }
  }, [initialData]);









  const services = useMemo(() =>  initialData?.data || [], [initialData]);
  const isLoading = isInitialLoading ;


  const memoizedValue = useMemo(() => ({
    services,
    favorites,
    servicesLoading:  isInitialLoading,
    servicesError:  initialError,
    servicesFetching: isLoading,
    servicesEmpty: !isInitialLoading && !(services.length),
  }), [ isLoading, isInitialLoading, initialError, services, favorites,]);




  const handleFavoriteToggle = useCallback((id, isFavorite) => {
    setFavorites(prevFavorites =>
      isFavorite ? [...prevFavorites, id] : prevFavorites.filter(favId => favId !== id)
    );
  }, []);












  const openFilters = useBoolean();

  const [sortBy, setSortBy] = useState('newest');



  const filters = useSetState({
    gender: [],

    rating: '',
    category: 'all',

    priceRange: { start: 0, end: 0 },

  });

  // const { searchResults, searchLoading } = useSearchProducts(debouncedQuery);
  const dataFiltered = applyFilter({ inputData: services, filters: filters.state, sortBy });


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


  const productsEmpty = !services.length;



  const renderResults = (
    <ProductFiltersResult filters={filters} totalResults={dataFiltered.length} />
  );

  const renderNotFound = <EmptyContent filled sx={{ py: 10 }} />;






  const handleSearch = useCallback((routeparams) => {
    const { searchLocation, searchCategories, searchKeyword } = routeparams;

    // Use "morocco" as the default if searchLocation is empty
    const location = searchLocation || "morocco";

    // Construct the base URL path
    let newPath = `${paths.career.root}/${location}`;
    if (searchCategories) {
      newPath += `/${searchCategories}`;
    }

    // Only add the searchKeyword if it's provided
    const searchQuery = searchKeyword ? `?searchKeyword=${searchKeyword}` : '';

    // Navigate to the new URL with router.push
    router.push(`${newPath}${searchQuery}`);
  }, [router, paths.career.root]);









  return (



    <>



            <Box sx={{ position: 'relative' }}>







                <ServicesHero categoryy="services" htitle="Service Providers "/>







                <Container

                maxWidth={false}

                sx={{
                mb: { xs: 17, md: 18 },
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


                        <Stack sx={{ py: 4,   }}/>

                        <Typography variant="h1" sx={visuallyHidden}> {seoTitle}</Typography>
                        <Typography variant="h2" sx={visuallyHidden}> {seoDescription}</Typography>







                        <Stack direction="row" justifyContent="space-between" sx={{ my: 1 }}>
                          {/* left side: filter button + counts */}
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <ProductFilters
                              filters={filters}
                              canReset={canReset}
                              open={openFilters.value}
                              onOpen={openFilters.onTrue}
                              onClose={openFilters.onFalse}
                              options={{
                                ratings: PRODUCT_RATING_OPTIONS,
                                genders: PRODUCT_GENDER_OPTIONS,
                                categories: ['all', ...PRODUCT_CATEGORY_OPTIONS],
                              }}
                            />
                            <Typography variant="body1" component="div">
                              {canReset ? (
                                <Box>
                                  <strong>{dataFiltered.length}</strong>
                                  <Box component="span" sx={{ color: 'text.secondary', ml: 0.5 }}>
                                    of {initialData?.pagination?.total ?? 0} results found
                                  </Box>
                                </Box>
                              ) : (
                                <Box>
                                  <strong>{initialData?.pagination?.total ?? 0}</strong>
                                  <Box component="span" sx={{ color: 'text.secondary', ml: 0.5 }}>
                                      results found
                                  </Box>
                                </Box>
                              )}
                            </Typography>
                          </Stack>

                          {/* right side: sort dropdown */}
                          <Stack alignItems="flex-end" spacing={2}>
                            <ProductSort sort={sortBy} onSort={handleSortBy} sortOptions={PRODUCT_SORT_OPTIONS} />
                          </Stack>
                        </Stack>







                    <Stack direction="row" justifyContent="space-between" >
                      <Stack spacing={2.5} sx={{ my: 3 }}>
                        {canReset && renderResults}
                      </Stack>


                    </Stack>




                    {!isLoading  && (notFound || productsEmpty) && renderNotFound}








                  <ServiceList jobs={dataFiltered} loading={isLoading} favorites={favorites} onFavoriteToggle={handleFavoriteToggle}

                  pagination={initialData?.pagination}
                      onPageChange={setCurrentPage}
                  />
                </Container>


    </>
  );
}


ServicesListViewType.propTypes = {

        listingData: PropTypes.object.isRequired,

  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,

    seoTitle: PropTypes.string.isRequired,

    seoDescription: PropTypes.string.isRequired,
};



function applyFilter({ inputData, filters, sortBy }) {
  const { gender, category, priceRange, rating } = filters;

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
  // filters
  if (gender.length) {
    inputData = inputData.filter((product) => product.gender.some((i) => gender.includes(i)));
  }

  if (category !== 'all') {
    inputData = inputData.filter((product) => product.category === category);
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



