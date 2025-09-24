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


export default function ExcursionsListView({ listingData }) {




  const router = useRouter();

  const searchParams = useSearchParams();


  const getsearchKeyword = searchParams.get('searchKeyword');

    const { currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);
  const [currentPage, setCurrentPage] = useState(1);

  const [favorites, setFavorites] = useState([]);



  // Query for initial services
  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['excursions',getsearchKeyword, currentPage],
    queryFn: () => CrudService.getSearchExcursionListings(getsearchKeyword, currentPage),
    initialData: currentPage === 1 ? listingData : undefined,



    onError: (error) => {
      console.error('Failed to fetch initial services:', error);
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







                <ServicesHero categoryy="excursions" htitle="Excursions in morocco"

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


ExcursionsListView.propTypes = {

      listingData: PropTypes.object.isRequired,



};



