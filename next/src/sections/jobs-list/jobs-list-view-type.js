'use client';

import { useState, useEffect, useCallback, useMemo  } from 'react';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';


import Container from '@mui/material/Container';
import { useSetState } from 'src/hooks/use-set-state';
import { orderBy } from 'src/utils/helper';

import { useBoolean } from 'src/hooks/use-boolean';
import { useTranslate } from 'src/locales/use-locales';

import { paths as getPaths } from 'src/routes/paths';
import { useQuery } from '@tanstack/react-query';
import Typography from '@mui/material/Typography';

import { useRouter, useSearchParams} from 'src/routes/hooks';

import CrudService from 'src/services/cruds-service';


import ServiceSearch from 'src/sections/components/services/filters/services-search';
import Stack from '@mui/material/Stack';

import { EmptyContent } from 'src/components/empty-content';

import { ProductSort } from 'src/sections/home/product-sort';

import { ProductFilters } from 'src/sections/home/product-filters';

import { ProductFiltersResult } from 'src/sections/home/product-filters-result';



import ServiceList from '../components/services/list/services-list';



const categories = [
  { value: 'software-developer', label: 'Software Developer' },
  { value: 'data-analyst', label: 'Data Analyst' },
  { value: 'graphic-designer', label: 'Graphic Designer' },
  { value: 'project-manager', label: 'Project Manager' },
  { value: 'accountant', label: 'Accountant' },
  { value: 'marketing-specialist', label: 'Marketing Specialist' },
  { value: 'sales-representative', label: 'Sales Representative' },
  { value: 'human-resources', label: 'Human Resources' },
  { value: 'teacher', label: 'Teacher' },
  { value: 'customer-service', label: 'Customer Service' },
  { value: 'civil-engineer', label: 'Civil Engineer' },
  { value: 'mechanical-engineer', label: 'Mechanical Engineer' },
  { value: 'electrical-engineer', label: 'Electrical Engineer' },
  { value: 'nurse', label: 'Nurse' },
  { value: 'doctor', label: 'Doctor' },
  { value: 'pharmacist', label: 'Pharmacist' },
  { value: 'lawyer', label: 'Lawyer' },
  { value: 'business-analyst', label: 'Business Analyst' },
  { value: 'financial-analyst', label: 'Financial Analyst' },
  { value: 'chef', label: 'Chef' },
  { value: 'waiter', label: 'Waiter' },
  { value: 'bartender', label: 'Bartender' },
  { value: 'driver', label: 'Driver' },
  { value: 'construction-worker', label: 'Construction Worker' },
  { value: 'plumber', label: 'Plumber' },
  { value: 'electrician', label: 'Electrician' },
  { value: 'carpenter', label: 'Carpenter' },
  { value: 'auto-mechanic', label: 'Auto Mechanic' },
  { value: 'web-designer', label: 'Web Designer' },
  { value: 'content-writer', label: 'Content Writer' },
  { value: 'translator', label: 'Translator' },
  { value: 'data-scientist', label: 'Data Scientist' },
  { value: 'mobile-app-developer', label: 'Mobile App Developer' },
  { value: 'seo-specialist', label: 'SEO Specialist' },
  { value: 'digital-marketer', label: 'Digital Marketer' },
  { value: 'social-media-manager', label: 'Social Media Manager' },
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'security-guard', label: 'Security Guard' },
  { value: 'event-planner', label: 'Event Planner' },
  { value: 'real-estate-agent', label: 'Real Estate Agent' },
  { value: 'photographer', label: 'Photographer' },
  { value: 'videographer', label: 'Videographer' },
  { value: 'fitness-trainer', label: 'Fitness Trainer' },
  { value: 'massage-therapist', label: 'Massage Therapist' },
  { value: 'scientist', label: 'Scientist' },
  { value: 'architect', label: 'Architect' },
  { value: 'pilot', label: 'Pilot' },
  { value: 'journalist', label: 'Journalist' },
  { value: 'editor', label: 'Editor' },
  { value: 'researcher', label: 'Researcher' }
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

export default function JobsListViewType({listingData, params, seoTitle , seoDescription }) {


  const searchParams = useSearchParams();
  const router = useRouter();


  const { currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const {city, type } = params;

  const getsearchKeyword = searchParams.get('searchKeyword');

  const [currentPage, setCurrentPage] = useState(1);

  const [favorites, setFavorites] = useState([]);





  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['jobs', city, type, getsearchKeyword, currentPage],
    queryFn: () => CrudService.getSearchJobType(city, type, getsearchKeyword, currentPage),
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








  const jobs = useMemo(() =>  initialData?.data || [], [initialData]);
  const isLoading = isInitialLoading ;



  const memoizedValue = useMemo(() => ({
    jobs,
    favorites,
    jobsLoading:  isInitialLoading,
    jobsError:  initialError,
    jobsFetching: isLoading,
    jobsEmpty: !isInitialLoading && !(jobs.length),
  }), [ isLoading, isInitialLoading, initialError, jobs, favorites,]);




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
  const dataFiltered = applyFilter({ inputData: jobs, filters: filters.state, sortBy });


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



  const productsEmpty = !jobs.length;



  const renderResults = (
    <ProductFiltersResult filters={filters} totalResults={dataFiltered.length} />
  );

  const renderNotFound = <EmptyContent filled sx={{ py: 10 }} />;






  const handleSearch = useCallback((routeparams) => {
    const { searchLocation, searchCategories, searchKeyword } = routeparams;

    // Use "morocco" as the default if searchLocation is empty
    const location = searchLocation || "morocco";

    // Construct the base URL path
    let newPath = `${paths.job.root}/${location}`;
    if (searchCategories) {
      newPath += `/${searchCategories}`;
    }

    // Only add the searchKeyword if it's provided
    const searchQuery = searchKeyword ? `?searchKeyword=${searchKeyword}` : '';

    // Navigate to the new URL with router.push
    router.push(`${newPath}${searchQuery}`);
  }, [router, paths.job.root]);







  return (
    <Container
      maxWidth={false}
      sx={{
        mt: 7,

        paddingLeft: {xs: '8px', lg: '50px' },
        paddingRight: {xs: '8px', lg: '50px' },
      }}
    >
            <Typography variant="h1" sx={visuallyHidden}> {seoTitle}</Typography>
            <Typography variant="h2" sx={visuallyHidden}> {seoDescription}</Typography>








                    <ServiceSearch

                      categories={categories}
                      keywordCategoryMap={keywordCategoryMap}

                      onSearch={handleSearch}
                      sx={{
                        color: { md: 'common.white' },
                        colorr: "black",
                        placeholderColor: {
                          xs: '#919EAB',
                          md: '#919EAB',
                        },
                        my: { xs: 4, md: 0 },
                        bgcolor: (theme) => ({

                          md: theme.palette.common.white, // Adjusted as `alpha` was not defined
                        }),
                      }}
                    />




        <Stack  sx={{ my: 5 }}/>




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
  );
}

JobsListViewType.propTypes = {

        listingData: PropTypes.object.isRequired,

  params: PropTypes.shape({
    type: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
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



