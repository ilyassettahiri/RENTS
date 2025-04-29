'use client';

import { useState, useCallback, useMemo  } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';


import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';

import Review from 'src/sections/review/review';

import ListingImage from 'src/sections/listing-page/listing-image';

import ListingSummary from 'src/sections/listing-page/listing-summary';
import ListingForm from 'src/sections/listing-page/listing-form';

import ListingHeader from 'src/sections/listing-page/listing-header';

import Map from 'src/components/map';
import ServicesList from 'src/sections/components/services/list/services-list';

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
// ----------------------------------------------------------------------

export default function RestaurantPageView({ params, serviceData, seoDescription }) {

  const { t } = useTranslation();


  const [favorites, setFavorites] = useState(serviceData?.favorites || []);


  const { url } = params;











  const memoizedserviceData = useMemo(() => {
    const attributes = serviceData.data?.attributes || {};
    return {
      images: attributes.images || [],
      specifications: attributes.specifications || [],
      recentListings: attributes.recentlistings || [],

      reviewsListings: attributes.reviewslistings || [],
      description: attributes.description || '',
      seller: attributes.seller || {},

    };
  }, [serviceData]);




  const handleFavoriteToggle = useCallback((id, isFavorite) => {
    setFavorites(prevFavorites =>
      isFavorite ? [...prevFavorites, id] : prevFavorites.filter(favId => favId !== id)
    );
  }, []);





  return (





    <>




            <ListingImage images={memoizedserviceData.images || []}  params={params}/>




        <Container
          maxWidth={false}
          sx={{
            overflow: 'hidden',
            paddingLeft: {xs: '8px', lg: '50px' },
            paddingRight: {xs: '8px', lg: '50px' },
            position: 'relative',
            zIndex: 1,
            borderRadius: '10px',

            mt: { xs: -3,md: 0 },
            backgroundColor: 'white',



          }}
        >


            <Grid container columnSpacing={8} rowSpacing={5} direction="row-reverse" sx={{ mt: {xs: 0,  md:3 } }}>






                  <Grid xs={12} md={5} lg={4}

                  sx={{
                    display: { xs: 'none', md: 'block' },

                  }}

                  >

                      <ListingForm tour={serviceData.data} />

                  </Grid>




              <Grid xs={12} md={7} lg={8}>






                <ListingHeader
                  tour={serviceData.data}
                  seller={memoizedserviceData.seller}
                  favorites={favorites}
                  onFavoriteToggle={handleFavoriteToggle}
                />


                <Typography variant="h2" sx={visuallyHidden}> {seoDescription}</Typography>



                <Divider sx={{ borderStyle: 'dashed', my: 5 }} />




                  <ListingSummary
                    specifications={memoizedserviceData.specifications}
                    description={memoizedserviceData.description}
                    category="restaurants"
                  />

                  <Map offices={serviceData.data} sx={{ borderRadius: 2, mt: 3 }} />


              </Grid>
            </Grid>









              <Box sx={{ my: 5, display: { xs: 'block', md: 'none' }, }}>

                  <ListingForm tour={serviceData.data} />

              </Box>




            <Divider sx={{ borderStyle: 'dashed', my: 8 }} />


              <Review
                category="restaurants"
                url={url}
                reviews={memoizedserviceData.reviewsListings}
                seller={memoizedserviceData.seller}
              />



            <Divider sx={{ borderStyle: 'dashed', my: 8 }} />


            <Typography  sx={{typography: 'bodyh5', mt:9, mb: 6  }}> Similar Restaurants  </Typography>



            <ServicesList jobs={memoizedserviceData.recentListings}  favorites={favorites} onFavoriteToggle={handleFavoriteToggle}/>


        </Container>



    </>

  );
}

RestaurantPageView.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
  serviceData: PropTypes.object, // Expect job data or null
  seoDescription: PropTypes.string.isRequired,

};
