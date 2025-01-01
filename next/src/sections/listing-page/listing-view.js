"use client";

import { useState, useEffect, useCallback, useMemo  } from "react";
import PropTypes from 'prop-types';



import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';

import Stack from '@mui/material/Stack';

import Divider from '@mui/material/Divider';

import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';


import Review from 'src/sections/review/review';
import ListingSummary from 'src/sections/listing-page/listing-summary';
import StorePopularProducts from 'src/sections/store/landing/store-popular-products';
import ListingsCarousel from 'src/sections/home/listings-carousel';
import Map from 'src/components/map';


import ListingImageSkeleton from 'src/sections/listing-page/listing-image-skeleton';


import ListingHeader from './listing-header';



import ListingImage from './listing-image';


import ListingForm from './listing-form';


export default function ListingView({ params, listingData }) {

  const { category, url } = params;

  const { t } = useTranslation();



  const [favorites, setFavorites] = useState(listingData.favorites || []);


  const [isLoading, setIsLoading] = useState(true); // Loading state

  useEffect(() => {
    // Directly set loading to false on component mount
    setIsLoading(false);
  }, []);






  const memoizedListingData = useMemo(() => {
    const attributes = listingData.data?.attributes || {};
    return {
      images: attributes.images || [],
      specifications: attributes.specifications || [],
      recentListings: attributes.recentlistings || [],
      sellerListings: attributes.sellerlistings || [],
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




          {isLoading ? (
            <ListingImageSkeleton />
          ) : (
              <ListingImage images={memoizedListingData.images || []}  params={params}/>
          )}


        <Container
          maxWidth={false}
          sx={{
            overflow: 'hidden',
            paddingLeft: { lg: '50px' },
            paddingRight: { lg: '50px' },
          }}
        >

          <Grid container columnSpacing={8} rowSpacing={5} direction="row-reverse" sx={{ mt: { xs: 1, }, }}>



                    <Grid
                      xs={12}
                      md={5}
                      lg={4}
                      sx={{
                        display: { xs: 'none', md: 'block' }, // Hide on extra-small screens, show on medium screens and up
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





              <Divider sx={{ borderStyle: 'dashed', my: 5 }} />



                  <ListingSummary
                    specifications={memoizedListingData.specifications}
                    description={memoizedListingData.description}
                    category={category}
                  />





            </Grid>
          </Grid>




          <Stack spacing={3} sx={{ my: 6 }}>


            <Map offices={listingData.data} sx={{ borderRadius: 2 }} />
          </Stack>







                <Box sx={{ my: 5, display: { xs: 'block', md: 'none' }, }}>





                      <ListingForm tour={listingData.data} />

                </Box>




          <Divider sx={{ my: 10 }} />


                  <Review
                    category={category}
                    url={url}
                    reviews={memoizedListingData.reviewsListings}
                    seller={memoizedListingData.seller}
                  />





                <Divider sx={{ my: 10 }} />




                <ListingsCarousel tours={memoizedListingData.sellerListings} title={t('Other listings from this store')} />





                  <ListingsCarousel tours={memoizedListingData.recentListings} title={t('Recommendedforyou')} />




                  <Divider sx={{ my: 7 }} />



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
