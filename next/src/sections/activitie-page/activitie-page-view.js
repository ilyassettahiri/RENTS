'use client';

import { useEffect, useState, useCallback, useMemo  } from 'react';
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
import { rememberListing } from 'src/utils/recently-viewed';
import BookingTrust from 'src/sections/components/why-rents/booking-trust';
import TrustStrip from 'src/sections/listing-page/trust-strip';
import CompanyCard from 'src/sections/listing-page/company-card';

import ListingHeader from 'src/sections/listing-page/listing-header';
import ListingBreadcrumbs from 'src/sections/listing-page/listing-breadcrumbs';


import ServicesItemSkeleton from 'src/sections/components/listings/list/listings-item-skeleton'; // Assuming you have a skeleton for service items
import { useFreshDetail } from 'src/hooks/use-fresh-detail';
import MapHeading from 'src/sections/listing-page/map-heading';

const ListingList = dynamic(() => import('src/sections/components/listings/list/listings-list'), {
  ssr: false,
  loading: () => (
    <Box
      sx={{
        columnGap: { xs: 3, md: 3 },
        display: 'grid',
        rowGap: { xs: 4, md: 8 },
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
// ----------------------------------------------------------------------



export default function ActivitiePageView({ params, serviceData: serverData}) {
  // Cached page: reload the data in the browser so booked dates and favourites are current.
  const serviceData = useFreshDetail(serverData, `activities/${params?.url}`);


  const { t } = useTranslation();



  // "Recently viewed" on the home page (this browser only)


  useEffect(() => {


    if (serviceData?.data?.id) rememberListing(serviceData.data);


  }, [serviceData]);


  const [favorites, setFavorites] = useState(serviceData?.favorites || []);

  // useState only reads its first value: follow the fresh (logged-in) data when it arrives.
  useEffect(() => {
    if (serviceData?.favorites) setFavorites(serviceData.favorites);
  }, [serviceData]);


  const { url } = params;










  const memoizedserviceData = useMemo(() => {
    const attributes = serviceData.data?.attributes || {};
    return {
      images: attributes.images || [],
      specifications: attributes.specifications || [],
      // Not the offer being viewed: it was the first "similar" one.
      recentListings: (attributes.recentlistings || []).filter((item) => (item?.attributes?.url ?? item?.url) !== url),
      expect: attributes.expect || {},

      reviewsListings: attributes.reviewslistings || [],
      description: attributes.description || '',
      seller: attributes.seller || {},

    };
  }, [serviceData, url]);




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
            // clip, not hidden: hidden made the booking box unable to stay in view (sticky)
            overflow: 'clip',
            paddingLeft: {xs: '8px', lg: '50px' },
            paddingRight: {xs: '8px', lg: '50px' },
            position: 'relative',
            zIndex: 1,
            borderRadius: '20px',

            mt: { xs: -4,md: 0 },
            backgroundColor: 'white',



          }}
        >


            <Grid container columnSpacing={8} rowSpacing={5}  sx={{ mt: {xs: 1,  md:3 } }}>







                  <Grid xs={12} md={7} lg={8}>






                    <ListingBreadcrumbs






                      section="activities"






                      city={String(serviceData?.data?.attributes?.city || 'morocco').trim().toLowerCase().replace(/\s+/g, '-')}






                    />






                    <ListingHeader
                      tour={serviceData.data}
                      seller={memoizedserviceData.seller}
                      favorites={favorites}
                      onFavoriteToggle={handleFavoriteToggle}
                    />






                    <Divider sx={{borderStyle: 'dashed',  my: 7 }} />




                      {/* Target of the phone bar's "Book" button (it had no target on these pages, so the tap did nothing) */}
                      <Box id="booking-form" sx={{ display: { xs: 'block', md: 'none' }, my: 10, scrollMarginTop: 80 }}>
                        <ListingForm tour={serviceData.data} />
                        <BookingTrust tour={serviceData.data} />
                      </Box>




                      <TrustStrip start />





                      <ListingSummary
                        specifications={memoizedserviceData.specifications}
                        description={memoizedserviceData.description}
                        category="activities"
                      />





                      <CompanyCard seller={memoizedserviceData.seller} start />



                      <Itenirary

                        iteniraries= {memoizedserviceData.expect}
                        titleb={t('What to expect')}
                      />

                      <Qa

                        qas={serviceData.data}
                      />




                  </Grid>









                    {/* RIGHT SIDEBAR COLUMN (Form shown ONLY on Desktop) */}
                    <Grid item xs={12} md={5} lg={4} sx={{ display: { xs: 'none', md: 'block' } }}>
                      {/* Stays in view while the guest reads the page */}
                      <Box sx={{ position: 'sticky', top: 96 }}>
                        <ListingForm tour={serviceData.data} />
                        <BookingTrust tour={serviceData.data} />
                      </Box>
                    </Grid>




            </Grid>












              <MapHeading
                start
                address={serviceData?.data?.attributes?.address}
                city={serviceData?.data?.attributes?.city}
                sx={{ mt: 7 }}
              />
              <Map offices={serviceData.data} sx={{ borderRadius: 2 }} />



              <Review
                category="activities"
                url={url}
                reviews={memoizedserviceData.reviewsListings}
                seller={memoizedserviceData.seller}
              />



            <Divider sx={{  my: 9 }} />


            <Typography  sx={{typography: 'bodyh5', mt:9, mb: 6  }}> {t('Similar Activities')}  </Typography>



            <ListingList tours={memoizedserviceData.recentListings}  favorites={favorites} onFavoriteToggle={handleFavoriteToggle}/>


        </Container>



    </>

  );
}

ActivitiePageView.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
  serviceData: PropTypes.object, // Expect job data or null


};
