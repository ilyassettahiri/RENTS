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


import Review from 'src/sections/review/review';
import ListingSummary from 'src/sections/listing-page/listing-summary';

import ListingsCarousel from 'src/sections/home/listings-carousel';
import Map from 'src/components/map';




import ListingHeader from './listing-header';



import ListingImage from './listing-image';


import ListingForm from './listing-form';


const StorePopularProducts = dynamic(
  () => import('src/sections/store/landing/store-popular-products'),
  { ssr: false, loading: () => <span /> }
);


export default function ListingView({ params, listingData, seoDescription, seoTitle }) {

  const { category, url } = params;

  const { t } = useTranslation();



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
            borderRadius: '10px',

            mt: { xs: -3,md: 0 },
            backgroundColor: 'white',
          }}
        >

          <Grid container columnSpacing={8} rowSpacing={5} direction="row-reverse" sx={{ mt: {xs: 0,  md: 3 } }}>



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
                <Typography variant="h2" sx={{ display: 'none'}}> {seoTitle}</Typography>

                <Typography sx={{ display: 'none'}}> {seoDescription}</Typography>



                <Divider sx={{ borderStyle: 'dashed', my: 5 }} />



                  <ListingSummary
                    specifications={memoizedListingData.specifications}
                    description={memoizedListingData.description}
                    category={category}
                  />


                  <Map offices={listingData.data} sx={{ borderRadius: 2, mt: 3 }} />



            </Grid>
          </Grid>











                <Box sx={{ my: 7, display: { xs: 'block', md: 'none' }, }}>





                      <ListingForm tour={listingData.data} />

                </Box>




          <Divider sx={{ borderStyle: 'dashed', my: 8 }} />


                  <Review
                    category={category}
                    url={url}
                    reviews={memoizedListingData.reviewsListings}
                    seller={memoizedListingData.seller}
                  />





                <Divider sx={{borderStyle: 'dashed', my: 8 }} />









                  <ListingsCarousel tours={memoizedListingData.recentListings} title={t('Recommendedforyou')} />




                  <Stack sx={{ my: 3 }} />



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
  seoDescription: PropTypes.string.isRequired,
  seoTitle: PropTypes.string.isRequired,
};
