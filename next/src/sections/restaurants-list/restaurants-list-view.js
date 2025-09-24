'use client';

import { useState, useEffect, useCallback, useMemo  } from 'react';
import Container from '@mui/material/Container';
import PropTypes from 'prop-types';
import dynamic from 'next/dynamic';

import { useTranslate } from 'src/locales/use-locales';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import { paths as getPaths } from 'src/routes/paths';
import { useQuery } from '@tanstack/react-query';
import Typography from '@mui/material/Typography';

import { useRouter, useSearchParams} from 'src/routes/hooks';

import CrudService from 'src/services/cruds-service';


import ServiceSearch from 'src/sections/components/services/filters/services-search';
import Stack from '@mui/material/Stack';


import ServicesHero from 'src/sections/services-list/services-hero';



import ListingsItemSkeleton from 'src/sections/components/listings/list/listings-item-skeleton';


const ServiceList = dynamic(() => import('src/sections/components/services/list/services-list'), {
  ssr: false,
  loading: () => (
    <Box
      sx={{
        columnGap: { xs: 3, md: 3 },
        display: 'grid',
        rowGap: { xs: 8, md: 8 },
        gridTemplateColumns: {
          xs: 'repeat(1, 1fr)',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(4, 1fr)',
        },
      }}
    >
      {[...Array(8)].map((_, index) => (
        <ListingsItemSkeleton key={index} />
      ))}
    </Box>
  ),
});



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


export default function RestaurantsListView({ listingData }) {




  const router = useRouter();

  const searchParams = useSearchParams();


  const getsearchKeyword = searchParams.get('searchKeyword');


    const { currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);
  const [currentPage, setCurrentPage] = useState(1);

  const [favorites, setFavorites] = useState([]);



  // Query for initial services
  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['restaurants' ,getsearchKeyword, currentPage],
    queryFn: () => CrudService.getSearchRestaurantListings(getsearchKeyword, currentPage),
    initialData: currentPage === 1 ? listingData : undefined,

    onError: (error) => {
      console.error('Failed to fetch initial restaurants:', error);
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








  const handleSearch = useCallback((routeparams) => {
    const { searchLocation, searchCategories, searchKeyword } = routeparams;

    // Use "morocco" as the default if searchLocation is empty
    const location = searchLocation || "morocco";

    // Construct the base URL path
    let newPath = `${paths.restaurant.restaurants}/${location}`;
    if (searchCategories) {
      newPath += `/${searchCategories}`;
    }

    // Only add the searchKeyword if it's provided
    const searchQuery = searchKeyword ? `?searchKeyword=${searchKeyword}` : '';

    // Navigate to the new URL with router.push
    router.push(`${newPath}${searchQuery}`);
  }, [router, paths.restaurant.restaurants]);





  return (



    <>



            <Box sx={{ position: 'relative' }}>







                <ServicesHero categoryy="restaurants" htitle="Restaurants in morocco"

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

                                      mt: { xs: -8, md: -8 },

                                      paddingLeft: {xs: '8px', lg: '50px' },
                                      paddingRight: {xs: '8px', lg: '50px' },
                                      backgroundColor: 'white',
                                    }}
              >


                        <Stack sx={{ py: 4,   }}/>


                        <Typography variant="h1" component="h1" sx={{ display: 'none' }}>
                            Discover Trusted Services Across Morocco
                            From cleaning and maintenance to event planning and personal care, find reliable services near you on RENTS.ma. Explore, compare, and connect with professionals for all your needs.



                        </Typography>



















                <ServiceList jobs={services} loading={isLoading} favorites={favorites} onFavoriteToggle={handleFavoriteToggle}

                pagination={initialData?.pagination}
                    onPageChange={setCurrentPage}
                />
              </Container>


    </>
  );
}



RestaurantsListView.propTypes = {

  listingData: PropTypes.object.isRequired,



};


