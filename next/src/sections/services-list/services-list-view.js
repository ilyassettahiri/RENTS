'use client';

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


export default function ServicesListView({ listingData, heroTitle }) {




  const router = useRouter();

  const [getsearchKeyword, searchKeywordReader] = useSearchKeyword();
  // Cached pages carry no favourites: logged-in users reload the listings with their login.
  const { isAuthenticated: isLoggedIn } = useContext(AuthContext);



    const { t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);
  const [currentPage, setCurrentPage] = useState(1);




  // Query for initial services
  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['services',getsearchKeyword, currentPage, isLoggedIn],
    queryFn: () => CrudService.getSearchServiceListings(getsearchKeyword, currentPage),
    initialData: currentPage === 1 && !isLoggedIn && !getsearchKeyword ? listingData : undefined,
    // Keep showing the server's cards while the logged-in reload runs (no skeleton flash).
    placeholderData: currentPage === 1 ? listingData : undefined,



    onError: (error) => {
      console.error('Failed to fetch initial services:', error);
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







                <ServicesHero h1Title={heroTitle} categoryy="services" htitle={t('Services in morocco')}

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

                    <Stack sx={{ py: 4,   }}/>

                    {/* The page H1 is rendered by app/(lang)/en|fr/services/page.js */}



















            <FilteredListings
                listings={services}
                loading={isLoading}
                pagination={initialData?.pagination}
                onPageChange={setCurrentPage}
                fetchPage={(page) => CrudService.getSearchServiceListings(getsearchKeyword, page)}
                queryKey={['services', getsearchKeyword, isLoggedIn]}
                showCity
                emptyState={<SectionEmptyState title={t('No services listed yet')} keyword={getsearchKeyword} allLabel={t('See all services')} />}
              />
          </Container>


    </>

  );
}


ServicesListView.propTypes = {
  heroTitle: PropTypes.string,

      listingData: PropTypes.object.isRequired,



};


