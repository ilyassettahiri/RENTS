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








import { useFreshDetail } from 'src/hooks/use-fresh-detail';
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


export default function ListingView({ params, listingData: serverData}) {
  // Cached page: reload the data in the browser so booked dates and favourites are current.
  const listingData = useFreshDetail(serverData, `listings/${params?.category}/${params?.url}`);


  const { category, url } = params;

  const { t } = useTranslation();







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






                  <Grid container columnSpacing={8} rowSpacing={5} sx={{ mt: { xs: 1, md: 3 } }}>

                    {/* MAIN LEFT COLUMN (Desktop Layout Preserved Intact) */}
                    <Grid item xs={12} md={7} lg={8}>
                      <ListingHeader
                        tour={listingData.data}
                        seller={memoizedListingData.seller}
                      />



                      <Divider sx={{ borderStyle: 'dashed', my: 7 }} />

                      <Box sx={{ display: { xs: 'block', md: 'none' }, my: 10 }}>
                        <ListingForm tour={listingData.data} />
                      </Box>

                      <ListingSummary
                        specifications={memoizedListingData.specifications}
                        description={memoizedListingData.description}
                        category={category}
                      />

                      <Qa qas={listingData.data} />
                    </Grid>

                    {/* RIGHT SIDEBAR COLUMN (Form shown ONLY on Desktop) */}
                    <Grid item xs={12} md={5} lg={4} sx={{ display: { xs: 'none', md: 'block' } }}>
                      <ListingForm tour={listingData.data} />
                    </Grid>

                  </Grid>











                  <Map offices={listingData.data} sx={{ borderRadius: 2, mt: 15 }} />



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
                  recentListingsMarrakech={listingData?.data?.attributes?.recentlistingsmarrakech}
                  recentListingsAgadir={listingData?.data?.attributes?.recentlistingsagadir}
                  recentListingsCasablanca={listingData?.data?.attributes?.recentlistingscasablanca}
                  recentListingsTanger={listingData?.data?.attributes?.recentlistingstanger}
                  recentListingsRabat={listingData?.data?.attributes?.recentlistingsrabat}
                  recentListingsTaghazout={listingData?.data?.attributes?.recentlistingstaghazout}
                  recentListingsTamraght={listingData?.data?.attributes?.recentlistingstamraght}
                  recentListingsEssaouira={listingData?.data?.attributes?.recentlistingsessaouira}
                  recentListingsOuarzazate={listingData?.data?.attributes?.recentlistingsouarzazate}
                  recentListingsImsouane={listingData?.data?.attributes?.recentlistingsimsouane}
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
