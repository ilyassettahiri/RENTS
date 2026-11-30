'use client';

import PropTypes from 'prop-types';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useContext, useCallback } from "react";

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/routes/hooks';
import { paths as getPaths } from 'src/routes/paths';

import { onlyListedCategories } from 'src/utils/listing-seo';
import { rentalSuggestions, sectionSearchHref, isRentalSuggestion } from 'src/utils/search-suggestions';

import CrudService from 'src/services/cruds-service';
import { useTranslate } from 'src/locales/use-locales';
import { AuthContext } from 'src/context/AuthContextProvider';

import WhyRents from 'src/sections/components/why-rents/why-rents';
import ListingList from 'src/sections/components/listings/list/listings-list';
import ServiceSearch from 'src/sections/components/services/filters/services-search';

import HomeHero from './home-hero';
import RecentlyViewed from './recently-viewed';


// Cards render on the server so visitors and Google see the listings in the first HTML
// (before, ssr:false sent only 8 grey placeholder boxes). Same as home-view-category.js.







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







export default function HomeView({ homeData, heroTitle, listedCategories }) {
  // Only categories with listings (7 of the 12 were empty and led to "0 results")
  const shownCategories = onlyListedCategories(categories, listedCategories?.all);





  const router = useRouter();



  const {t, currentLang } = useTranslate();


  const paths = getPaths(currentLang.value);








  const { handleCategoryClick, isAuthenticated } = useContext(AuthContext);

  // The homepage HTML is cached and shared by all visitors, so its listings never show a user's
  // favourites. For logged-in users, load the listings again with their login to get the hearts.
  const { data: userHomeData } = useQuery({
    queryKey: ['home-with-favorites'],
    queryFn: () => CrudService.getHome(),
    enabled: !!isAuthenticated,
    staleTime: 60 * 1000,
  });


















  const memoizedHomeData = useMemo(() => {
    if (isAuthenticated && userHomeData?.data) return { velos: userHomeData.data, popular: userHomeData.popular || [] };
    if (!homeData) return {};

    const attributes = homeData.data || [];



    return {



     velos: homeData.data || [],
     popular: homeData.popular || [],





    };
  }, [homeData, isAuthenticated, userHomeData]);

  const {




    velos = [],
    popular = [],





  } = memoizedHomeData;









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

      <Box sx={{ position: 'relative' }}>






            <HomeHero tours={shownCategories} categoryy="motorcycles" title={heroTitle} />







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
                    categories={shownCategories}
                    keywordCategoryMap={rentalSuggestions(currentLang?.value)}

                  />












        </Container>
      </Box>

      {/* Why book on RENTS.ma: verified companies, free cancellation, pay at pickup, no fees */}
      <WhyRents />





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


              <Stack sx={{ py: 4,   }}/>

              {/* The visitor's recently viewed listings (their browser only) */}
              <RecentlyViewed />

              {/* Most saved by travellers (GET home "popular"): shown once there are at least 4,
                  so a near-empty row never appears */}
              {popular.length >= 4 && (
                <Box component="section" sx={{ mb: 6 }}>
                  <Typography component="h2" variant="h4" sx={{ mb: 0.5 }}>{t('homePopularTitle')}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>{t('homePopularText')}</Typography>
                  <ListingList tours={popular} loading={false} />
                </Box>
              )}















              <ListingList tours={velos}  loading={false} />






            </Container>




    </>
  );
}









HomeView.propTypes = {
  listedCategories: PropTypes.shape({
    all: PropTypes.arrayOf(PropTypes.string),
    byCity: PropTypes.object,
  }),
  heroTitle: PropTypes.string,
  homeData: PropTypes.shape({
    data: PropTypes.array,
    popular: PropTypes.array,


  }),
};
