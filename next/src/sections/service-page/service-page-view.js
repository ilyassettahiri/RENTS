'use client';

import { useState, useEffect, useCallback, useMemo  } from 'react';
import CrudService from 'src/services/cruds-service';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';

import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';

import Review from 'src/sections/review/review';

import { useBoolean } from 'src/hooks/use-boolean';
import { useResponsive } from 'src/hooks/use-responsive';
import ListingImageSkeleton from 'src/sections/listing-page/listing-image-skeleton';
import ListingImage from 'src/sections/listing-page/listing-image';

import ListingSummary from 'src/sections/listing-page/listing-summary';
import ListingForm from 'src/sections/listing-page/listing-form';
import ListingsCarouselService from 'src/sections/home/lisings-carousel-service';
import ListingHeaderSkeleton from 'src/sections/listing-page/listing-header-skeleton';

import ListingHeader from 'src/sections/listing-page/listing-header';

import Map from 'src/components/map';
import MarkdownSkeleton from 'src/components/markdown/markdown-skeleton';


import ServicesDetailsHeroSkeleton from 'src/sections/components/services/details/services-details-hero-skeleton';
import ListingFormSkeleton from 'src/sections/listing-page/listing-form-skeleton';
import ServicesList from 'src/sections/components/services/list/services-list';

import ServicesDetailsHero from '../components/services/details/services-details-hero';

// ----------------------------------------------------------------------

export default function ServicePageView({ params, serviceData }) {
  const mdUp = useResponsive('up', 'md');
  const { t } = useTranslation();


  const [favorites, setFavorites] = useState(serviceData?.favorites || []);


  const { url } = params;



  const [isLoading, setIsLoading] = useState(true); // Loading state

  useEffect(() => {
    // Directly set loading to false on component mount
    setIsLoading(false);
  }, []);








  const memoizedserviceData = useMemo(() => {
    const attributes = serviceData.data?.attributes || {};
    return {
      images: attributes.images || [],
      specifications: attributes.specifications || [],
      recentListings: attributes.recentlistings || [],
      sellerListings: attributes.sellerlistings || [],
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




        {isLoading ? (
          <ListingImageSkeleton />
        ) : (
            <ListingImage images={memoizedserviceData.images || []}  params={params}/>
        )}



        <Container
          maxWidth={false}
          sx={{
            overflow: 'hidden',
            paddingLeft: { lg: '50px' },
            paddingRight: { lg: '50px' },

            mb: 10,

          }}
        >


            <Grid container columnSpacing={8} rowSpacing={5} direction="row-reverse" sx={{ mt: { xs: 0, md: 5 },  }}>
              <Grid xs={12} md={5} lg={4}>





                  <Grid xs={12} md={5} lg={4}

                  sx={{
                    display: { xs: 'none', md: 'block' }, // Hide on extra-small screens, show on medium screens and up
                  }}

                  >
                    {isLoading ? (
                      <ListingFormSkeleton />
                    ) : (
                      <ListingForm tour={serviceData.data} />
                    )}
                  </Grid>


              </Grid>

              <Grid xs={12} md={7} lg={8}>




              {isLoading ? (
                  <ListingHeaderSkeleton />
                ) : (

                  <ListingHeader
                  tour={serviceData.data}
                  seller={memoizedserviceData.seller}
                  favorites={favorites}
                  onFavoriteToggle={handleFavoriteToggle}
                />


                )}


              <Divider sx={{ borderStyle: 'dashed', my: 5 }} />



                {isLoading ? (
                  <ListingHeaderSkeleton />
                ) : (
                  <ListingSummary
                    specifications={memoizedserviceData.specifications}
                    description={memoizedserviceData.description}
                    category="services"
                  />
                )}


              </Grid>
            </Grid>





            <Stack spacing={3} sx={{ my: 6 }}>


              {serviceData && <Map offices={serviceData.data} sx={{ borderRadius: 2 }} />}
            </Stack>





              <Box sx={{ my: 5, display: { xs: 'block', md: 'none' }, }}>
                {isLoading ? (
                  <ListingFormSkeleton />
                ) : (
                  <ListingForm tour={serviceData.data} />
                )}
              </Box>




            <Divider sx={{ my: 10 }} />

            {serviceData && (
              <Review
                category="services"
                url={url}
                reviews={memoizedserviceData.reviewsListings}
                seller={memoizedserviceData.seller}
              />
            )}


            <Divider sx={{ my: 10 }} />


            {serviceData && <ListingsCarouselService tours={memoizedserviceData.sellerListings} title={t('Other listings from this store')} />}

            <Typography variant="h4" sx={{ my: 6 }}> Similar Services  </Typography>



            <ServicesList jobs={memoizedserviceData.recentListings} loading={isLoading} favorites={favorites} onFavoriteToggle={handleFavoriteToggle}/>


        </Container>



    </>

  );
}

ServicePageView.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
  serviceData: PropTypes.object, // Expect job data or null
};
