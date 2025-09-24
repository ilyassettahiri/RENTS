'use client';



import { useState, useCallback, useMemo  } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';

import dynamic from 'next/dynamic';

import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';




import JobForm from 'src/sections/job-page/job-form';
import Map from 'src/components/map';


import JobList from 'src/sections/components/services/list/job-list';

import ServicesDetailsHero from '../components/services/details/jobs-details-hero';


const ListingSummary = dynamic(() => import('src/sections/listing-page/listing-summary'), {
  ssr: false,
  loading: () => <div style={{ height: 250 }} />, // Or a custom skeleton loader
});

const Qa = dynamic(() => import('src/sections/listing-page/qa'), {
  ssr: false,
  loading: () => <div style={{ height: 200 }} />,
});


// ----------------------------------------------------------------------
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

export default function JobPageView({ params, jobData}) {


  const [favorites, setFavorites] = useState(jobData?.favorites || []);







  const memoizedJobData = useMemo(() => {
    const specifications = jobData?.data?.attributes?.specifications || [];
    const recentListings = jobData?.data?.attributes?.recentlistings || [];
    const sellerlistings = jobData?.data?.attributes?.sellerlistings || [];

    const serviceEmpty = !recentListings.length;

    return {
      specifications,
      recentListings,
      sellerlistings,
      favorites: jobData?.favorites || [],
      serviceEmpty,
    };
  }, [jobData]);

  const handleFavoriteToggle = useCallback((id, isFavorite) => {
    setFavorites(prevFavorites =>
      isFavorite ? [...prevFavorites, id] : prevFavorites.filter(favId => favId !== id)
    );
  }, []);





  return (


    <>



            <ServicesDetailsHero
              job={jobData.data}
              favorites={favorites}
              onFavoriteToggle={handleFavoriteToggle}
            />




        <Container
          maxWidth={false}
          sx={{
            overflow: 'hidden',
            paddingLeft: {xs: '8px', lg: '50px' },
            paddingRight: {xs: '8px', lg: '50px' },
            mb: 10,

          }}
        >


            <Grid container columnSpacing={8} rowSpacing={5} direction="row-reverse" sx={{ mt: { xs: 0, md: 7 }, }}>
              <Grid xs={12} md={5} lg={4}>






                  <Grid xs={12} md={5} lg={4}

                  sx={{
                    display: { xs: 'none', md: 'block' }, // Hide on extra-small screens, show on medium screens and up
                  }}
                  >

                      <JobForm tour={jobData.data} action = 'Postuler via WhatsApp'/>

                  </Grid>


              </Grid>

              <Grid xs={12} md={7} lg={8}>



                  <ListingSummary
                  specifications={memoizedJobData.specifications}
                  description={jobData?.data?.attributes?.description}
                  category="jobs"
                  />

                                    <Qa

                                      qas={jobData.data}
                                    />

                  <Map offices={jobData.data} sx={{ borderRadius: 2, mt: 3 }} />


              </Grid>
            </Grid>









              <Box sx={{ my: 7, display: { xs: 'block', md: 'none' }, }}>

                  <JobForm tour={jobData.data} action = 'Postuler'/>

              </Box>




            <Divider sx={{  my: 8 }} />




            <Typography  sx={{typography: 'bodyh5', mb: 6 }}> Similar jobs  </Typography>




            <JobList jobs={memoizedJobData.recentListings}  favorites={favorites} onFavoriteToggle={handleFavoriteToggle}/>


        </Container>


    </>
  );
}

JobPageView.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
  jobData: PropTypes.object, // Expect job data or null


};
