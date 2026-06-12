"use client";

import { useState, useCallback, useMemo  } from "react";
import PropTypes from 'prop-types';

import dynamic from 'next/dynamic';



import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';

import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

import Divider from '@mui/material/Divider';

import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';








import ListingHeader from './listing-header';



import ListingImage from './listing-image';


import ListingForm from './listing-form';


const ListingSummary = dynamic(() => import('src/sections/listing-page/listing-summary'), {
  ssr: false,
  loading: () => <div style={{ height: 250 }} />, // Or a custom skeleton loader
});

const Qa = dynamic(() => import('src/sections/listing-page/qa'), {
  ssr: false,
  loading: () => <div style={{ height: 200 }} />,
});

const ListingsCarousel = dynamic(() => import('src/sections/home/listings-carousel'), {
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


const StorePopularProducts = dynamic(
  () => import('src/sections/store/landing/store-popular-products'),
  { ssr: false, loading: () => <span /> }
);


export default function ListingView({ params, listingData}) {

  const { category, url } = params;

  const { t } = useTranslation();

  //console.log(listingData);

  const [favorites, setFavorites] = useState(listingData.favorites || []);









  const memoizedListingData = useMemo(() => {
    const attributes = listingData.data?.attributes || {};
    return {
      images: attributes.images || [],
      specifications: attributes.specifications || [],
      recentListings: attributes.recentlistings || [],

      reviewsListings: attributes.reviewslistings || [],
      description: attributes.description || '',
      seller: attributes.seller || {},

    };
  }, [listingData]);




  const handleFavoriteToggle = useCallback((id, isFavorite) => {
    setFavorites(prevFavorites =>
      isFavorite ? [...prevFavorites, id] : prevFavorites.filter(favId => favId !== id)
    );
  }, []);





  return (


    <>




        <ListingImage images={memoizedListingData.images || []}  params={params}/>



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

          <Grid container columnSpacing={8} rowSpacing={5} direction="row-reverse" sx={{ mt: {xs: 1,  md: 3 } }}>



                    <Grid
                      xs={12}
                      md={5}
                      lg={4}
                      sx={{
                        display: { xs: 'none', md: 'block' },

                      }}
                    >

                        <ListingForm tour={listingData.data} />

                    </Grid>



            <Grid xs={12} md={7} lg={8}>





                <ListingHeader
                  tour={listingData.data}
                  seller={memoizedListingData.seller}
                  favorites={favorites}
                  onFavoriteToggle={handleFavoriteToggle}
                />


                <Divider sx={{  my: 7 }} />



                  <ListingSummary
                    specifications={memoizedListingData.specifications}
                    description={memoizedListingData.description}
                    category={category}
                  />

                  <Qa

                    qas={listingData.data}
                  />


                  <Map offices={listingData.data} sx={{ borderRadius: 2, mt: 4 }} />



            </Grid>
          </Grid>











                <Box sx={{ my: 10, display: { xs: 'block', md: 'none' }, }}>





                      <ListingForm tour={listingData.data} />

                </Box>




          <Divider sx={{  my: 11 }} />


                  <Review
                    category={category}
                    url={url}
                    reviews={memoizedListingData.reviewsListings}
                    seller={memoizedListingData.seller}
                  />





                <Divider sx={{ my: 10 }} />









                  <ListingsCarousel tours={memoizedListingData.recentListings} title={t('Recommendedforyou')} />




                  <Stack sx={{ my: 6 }} />



                  <StorePopularProducts
                    recentListingsCasablanca={listingData.data.attributes.recentlistingscasablanca}
                    recentListingsMarrakech={listingData.data.attributes.recentlistingsmarrakech}
                    recentListingsTanger={listingData.data.attributes.recentlistingstanger}
                    recentListingsRabat={listingData.data.attributes.recentlistingsrabat}
                    recentListingsFes={listingData.data.attributes.recentlistingsfes}
                    recentListingsAgadir={listingData.data.attributes.recentlistingsagadir}
                    recentListingsMeknes={listingData.data.attributes.recentlistingsmeknes}
                    recentListingsOujda={listingData.data.attributes.recentlistingsojuda}
                    recentListingsKenitra={listingData.data.attributes.recentlistingskenitra}
                    recentListingsTetouan={listingData.data.attributes.recentlistingstetouan}
                  />

        </Container>


    </>
  );
}

ListingView.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
  listingData: PropTypes.object,

};
