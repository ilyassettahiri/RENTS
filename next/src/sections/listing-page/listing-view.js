"use client";

import PropTypes from 'prop-types';
import dynamic from 'next/dynamic';
import { useTranslation } from 'react-i18next';
import { useMemo, useEffect, useCallback } from "react";

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';

import { useFreshDetail } from 'src/hooks/use-fresh-detail';
import { rememberListing } from 'src/utils/recently-viewed';

import LazyWhenVisible from 'src/components/lazy-when-visible';

import { ReportLink } from 'src/sections/components/report/report-dialog';

// Description, specifications and FAQ render on the server: they were browser-only (ssr:false),
import Qa from './qa';
import TrustStrip from './trust-strip';
import MapHeading from './map-heading';
import CompanyCard from './company-card';
import ListingForm from './listing-form';
import ListingImage from './listing-image';
import ListingHeader from './listing-header';
// so the listing's description, the most unique text on the page, was missing from the HTML.
import ListingSummary from './listing-summary';
import ListingBreadcrumbs from './listing-breadcrumbs';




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

  // "Recently viewed" on the home page (this browser only)
  useEffect(() => {
    if (serverData?.data?.id) rememberListing(serverData.data);
  }, [serverData]);

  // Link from the "How was your rental?" email (#write-review): the reviews load only when
  // scrolled near, so scroll to their placeholder first; once loaded, the review section opens
  // the form for a signed-in customer.
  useEffect(() => {
    if (typeof window === 'undefined' || window.location.hash !== '#write-review') return undefined;
    const timer = setTimeout(() => {
      document.getElementById('reviews-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 600);
    return () => clearTimeout(timer);
  }, []);







  // Suggestions included the listing being viewed ("Popular cities" and "Recommended for you").
  const notThisListing = useCallback(
    (list) => (list || []).filter((item) => (item?.attributes?.url ?? item?.url) !== url),
    [url]
  );

  const memoizedListingData = useMemo(() => {
    const attributes = listingData.data?.attributes || {};
    return {
      images: attributes.images || [],
      specifications: attributes.specifications || [],
      recentListings: notThisListing(attributes.recentlistings),

      reviewsListings: attributes.reviewslistings || [],
      description: attributes.description || '',
      seller: attributes.seller || {},

    };
  }, [listingData, notThisListing]);






  return (


    <>




        <ListingImage images={memoizedListingData.images || []}  params={params}/>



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






                  {/* One booking form, placed by CSS grid: under the header on phones, in the right
                      column on desktop. There used to be two forms (one hidden by CSS), and both
                      were mounted and run on every visit. */}
                  <Box
                    sx={{
                      mt: { xs: 1, md: 3 },
                      display: 'grid',
                      columnGap: 8,
                      gridTemplateColumns: {
                        xs: 'minmax(0, 1fr)',
                        md: 'minmax(0, 7fr) minmax(0, 5fr)',
                        lg: 'minmax(0, 8fr) minmax(0, 4fr)',
                      },
                      gridTemplateAreas: {
                        xs: '"header" "form" "content"',
                        md: '"header form" "content form"',
                      },
                    }}
                  >
                    <Box sx={{ gridArea: 'header', minWidth: 0 }}>
                      <ListingBreadcrumbs
                        city={String(listingData?.data?.attributes?.city || 'morocco')
                          .trim()
                          .toLowerCase()
                          .replace(/\s+/g, '-')}
                        category={category}
                      />
                      <ListingHeader
                        tour={listingData.data}
                        seller={memoizedListingData.seller}
                      />
                      {/* Phones: less space (divider 56 px each side + 80 px above the booking box
                          left a ~190 px blank gap before the price) */}
                      <Divider sx={{ borderStyle: 'dashed', my: { xs: 3, md: 7 } }} />
                    </Box>

                    {/* Desktop: the booking box stays in view while the guest reads the page */}
                    <Box id="booking-form" sx={{ gridArea: 'form', minWidth: 0, alignSelf: 'start', mt: { xs: 1, md: 0 }, mb: { xs: 6, md: 0 }, scrollMarginTop: 80, position: { md: 'sticky' }, top: { md: 96 } }}>
                      <ListingForm tour={listingData.data} />
                      {listingData?.data?.id && (
                        <Box sx={{ mt: 1, textAlign: 'center' }}>
                          <ReportLink
                            target={{ listing_id: listingData.data.id }}
                            source="listing"
                            title={listingData?.data?.attributes?.title}
                            label={t('reportListing')}
                          />
                        </Box>
                      )}
                    </Box>

                    <Box sx={{ gridArea: 'content', minWidth: 0 }}>
                      <TrustStrip />

                      <ListingSummary
                        specifications={memoizedListingData.specifications}
                        description={memoizedListingData.description}
                        category={category}
                      />

                      <CompanyCard seller={memoizedListingData.seller} />

                      <Qa qas={listingData.data} />
                    </Box>
                  </Box>











                  {/* Google Map, reviews and recommendations load when the visitor scrolls near them */}
                  <MapHeading
                    address={listingData?.data?.attributes?.address}
                    city={listingData?.data?.attributes?.city}
                    sx={{ mt: 15 }}
                  />
                  <LazyWhenVisible minHeight={300}>
                    <Map offices={listingData.data} sx={{ borderRadius: 2 }} />
                  </LazyWhenVisible>



                  <Box id="reviews-anchor" sx={{ scrollMarginTop: 96 }} />
                  <LazyWhenVisible minHeight={200}>
                    <Review
                      category={category}
                      url={url}
                      reviews={memoizedListingData.reviewsListings}
                      seller={memoizedListingData.seller}
                    />
                  </LazyWhenVisible>





                <Divider sx={{ my: 10 }} />









                  <LazyWhenVisible minHeight={200}>
                    <ListingsCarousel tours={memoizedListingData.recentListings} title={t('Recommendedforyou')} />
                  </LazyWhenVisible>




                  <Stack sx={{ my: 6 }} />



                <LazyWhenVisible minHeight={50}>
                  <StorePopularProducts
                    recentListingsMarrakech={notThisListing(listingData?.data?.attributes?.recentlistingsmarrakech)}
                    recentListingsAgadir={notThisListing(listingData?.data?.attributes?.recentlistingsagadir)}
                    recentListingsCasablanca={notThisListing(listingData?.data?.attributes?.recentlistingscasablanca)}
                    recentListingsTanger={notThisListing(listingData?.data?.attributes?.recentlistingstanger)}
                    recentListingsRabat={notThisListing(listingData?.data?.attributes?.recentlistingsrabat)}
                    recentListingsTaghazout={notThisListing(listingData?.data?.attributes?.recentlistingstaghazout)}
                    recentListingsTamraght={notThisListing(listingData?.data?.attributes?.recentlistingstamraght)}
                    recentListingsEssaouira={notThisListing(listingData?.data?.attributes?.recentlistingsessaouira)}
                    recentListingsOuarzazate={notThisListing(listingData?.data?.attributes?.recentlistingsouarzazate)}
                    recentListingsImsouane={notThisListing(listingData?.data?.attributes?.recentlistingsimsouane)}
                    preferredCity={listingData?.data?.attributes?.city || params?.city}
                  />
                </LazyWhenVisible>

        </Container>


    </>
  );
}

ListingView.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    city: PropTypes.string,
  }).isRequired,
  listingData: PropTypes.object,

};
