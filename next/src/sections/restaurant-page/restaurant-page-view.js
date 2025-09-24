'use client';

import { useState, useCallback, useMemo  } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';

import dynamic from 'next/dynamic';

import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';


import ListingImage from 'src/sections/listing-page/listing-image';



import Itenirary from 'src/sections/listing-page/itenirary';


import ListingForm from 'src/sections/listing-page/listing-form';

import ListingHeader from 'src/sections/listing-page/listing-header';


import ServicesItemSkeleton from 'src/sections/components/listings/list/listings-item-skeleton'; // Assuming you have a skeleton for service items

const ServicesList = dynamic(() => import('src/sections/components/services/list/services-list'), {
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
        <ServicesItemSkeleton key={index} />
      ))}
    </Box>
  ),
});


const ListingSummary = dynamic(() => import('src/sections/listing-page/listing-summary'), {
  ssr: false,
  loading: () => <div style={{ height: 250 }} />, // Or a custom skeleton loader
});

const Qa = dynamic(() => import('src/sections/listing-page/qa'), {
  ssr: false,
  loading: () => <div style={{ height: 200 }} />,
});



const Map = dynamic(() => import('src/components/map'), {
  ssr: false,
  loading: () => <div style={{ height: 300 }}/>,
});


const Review = dynamic(() => import('src/sections/review/review'), {
  ssr: false, // avoid blocking SSR
  loading: () => <div style={{ height: 200 }}/>
});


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

export default function RestaurantPageView({ params, serviceData}) {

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
            borderRadius: '20px',

            mt: { xs: -4,md: 0 },
            backgroundColor: 'white',



          }}
        >


            <Grid container columnSpacing={8} rowSpacing={5} direction="row-reverse" sx={{ mt: {xs: 1,  md:3 } }}>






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






                <Divider sx={{  my: 7 }} />




                  <ListingSummary
                    specifications={memoizedserviceData.specifications}
                    description={memoizedserviceData.description}
                    category="restaurants"
                  />





                  <Itenirary

                    iteniraries={serviceData.data}
                    titleb="What to expect"
                  />


                  <Qa

                    qas={serviceData.data}
                  />





                  <Map offices={serviceData.data} sx={{ borderRadius: 2, mt: 4 }} />


              </Grid>
            </Grid>









              <Box sx={{ my: 10, display: { xs: 'block', md: 'none' }, }}>

                  <ListingForm tour={serviceData.data} />

              </Box>




            <Divider sx={{  my: 11 }} />


              <Review
                category="restaurants"
                url={url}
                reviews={memoizedserviceData.reviewsListings}
                seller={memoizedserviceData.seller}
              />



            <Divider sx={{  my: 9 }} />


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


};
