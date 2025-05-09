'use client';

import { useState, useEffect, useCallback, useMemo  } from 'react';
import Container from '@mui/material/Container';
import PropTypes from 'prop-types';

import { useRouter, useSearchParams} from 'src/routes/hooks';
import { useTranslate } from 'src/locales/use-locales';
import Box from '@mui/material/Box';

import { paths as getPaths } from 'src/routes/paths';

import { useQuery } from '@tanstack/react-query';

import Typography from '@mui/material/Typography';

import CrudService from 'src/services/cruds-service';
import ServicesHero from 'src/sections/services-list/services-hero';


import ServiceSearch from 'src/sections/components/services/filters/services-search';
import Stack from '@mui/material/Stack';




import JobList from '../components/services/list/job-list';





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



export default function JobsListView({ listingData }) {




  const router = useRouter();

  const searchParams = useSearchParams();


  const getsearchKeyword = searchParams.get('searchKeyword');

  const [currentPage, setCurrentPage] = useState(1);


  const [favorites, setFavorites] = useState([]);


  const { currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);


  // Query for initial services
  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['jobs' ,getsearchKeyword, currentPage],
    queryFn: () => CrudService.getSearchJobListings(getsearchKeyword, currentPage),
    initialData: currentPage === 1 ? listingData : undefined,

    onError: (error) => {
      console.error('Failed to fetch initial jobs:', error);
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


        <>




            <Box sx={{ position: 'relative' }}>







                <ServicesHero categoryy="jobs" htitle="Jobs in morocco"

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
                        Find Your Next Job Opportunity in Morocco
                        Explore a wide range of job openings across industries and locations. Discover full-time, part-time, and freelance opportunities on RENTS.ma and take the next step in your career.



                      </Typography>


























              <JobList jobs={jobs} loading={isLoading} favorites={favorites} onFavoriteToggle={handleFavoriteToggle}

                  pagination={initialData?.pagination}
                  onPageChange={setCurrentPage}
              />



            </Container>




        </>

  );
}



JobsListView.propTypes = {

  listingData: PropTypes.object.isRequired,



};





