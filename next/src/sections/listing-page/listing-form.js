'use client';

import { useState, useCallback , useMemo} from 'react';
import { useTranslate } from 'src/locales/use-locales';

import dynamic from 'next/dynamic';


import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import PropTypes from 'prop-types';


import { paths as getPaths } from 'src/routes/paths';

import ProductPrice from 'src/sections/store/common/product-price';
import ProductPriceSample from 'src/sections/store/common/product-price-sample';


import FilterGuests from 'src/sections/components/listings/filters/filter-guests';

const FilterTime = dynamic(() => import('src/sections/components/listings/filters/filter-time'), {
  ssr: false,
  loading: () => <div style={{ height: 52, background: '#f0f0f0', borderRadius: 4 }} />, // skeleton
});

export default function ListingForm({ tour, action = 'Book via WhatsApp' }) {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);



    const {t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const { attributes } = tour;
  const { price,per,city,jobtype, title, category, url, startdate, enddate, reservations, phone } = attributes;



  const formatJobType = (jobtypee) => {
    if (!jobtypee) return ""; // Return an empty string if jobtype is null or undefined
    return jobtypee
    .toLowerCase()
    .replace(/[^a-z0-9\u00C0-\u017F\s-]/g, "-") // Replace special characters with hyphens
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-");
  };


  const type = category === 'services' || category === 'jobs' || category === 'restaurants'
    ? formatJobType(jobtype)
    : `${category}-for-rent`;


  const getHref = () => {
    if (category === 'services') {
      return `${paths.career.root}/${city}/${type}/${url}`;
    }
    if (category === 'jobs') {
      return `${paths.job.root}/${city}/${type}/${url}`;
    }

    if (category === 'restaurants') {
      return `${paths.restaurant.restaurants}/${city}/${type}/${url}`;
    }

    return `${paths.travel.tour}/${city}/${category}/${type}/${url}`;
  };



  const [guests, setGuests] = useState({
    adults: 0,
    children: 0,
  });

  const disabledDateRanges = reservations.map(reservation => ({
    start: new Date(reservation.start),
    end: new Date(reservation.end)
  }));

  const handleChangeDepartureDay = useCallback((newValue) => {
    if (Array.isArray(newValue) && newValue.length === 2) {
      setStartDate(newValue[0] ? newValue[0].toISOString() : null);
      setEndDate(newValue[1] ? newValue[1].toISOString() : null);
      console.log(newValue[0], newValue[1]); // Ensure these are logged for debugging
    } else {
      console.error('Invalid date range value');
    }
  }, []);


  const handleIncrementGuests = useCallback(
    (guest) => {
      if (guest === 'children') {
        setGuests({ ...guests, children: guests.children + 1 });
      } else {
        setGuests({ ...guests, adults: guests.adults + 1 });
      }
    },
    [guests]
  );

  const handleDecreaseGuests = useCallback(
    (guest) => {
      if (guest === 'children') {
        setGuests({ ...guests, children: guests.children - 1 });
      } else {
        setGuests({ ...guests, adults: guests.adults - 1 });
      }
    },
    [guests]
  );

  const totalDays = startDate && endDate ? (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24) : 0;
  const totalPrice = totalDays * price;

  return (
    <Card>


        <Stack spacing={5} sx={{ px: 2, py: 3 }}>



            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography sx={{ typography: 'h1' }}>Price</Typography>
              <ProductPrice
                price={price}
                per={per}
                sx={{ typography: 'h1' }}
              />
            </Stack>






            <Stack spacing={1.5}>
              <FilterTime
                departureDay={[startDate, endDate]}
                onChangeDepartureDay={handleChangeDepartureDay}
                minDate={new Date(startdate)}
                maxDate={new Date(enddate)}
                disabledDateRanges={disabledDateRanges}
                sx={{

                  borderRadius: 1,
                  bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
                }}
              />

              {category !== 'services' && (

                        <Box
                          sx={{
                            py: 0.5,
                            mt: 2,
                            px: 1.5,
                            borderRadius: 1,
                            bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
                          }}
                        >


                              <FilterGuests
                                guests={guests}
                                onDecreaseGuests={handleDecreaseGuests}
                                onIncrementGuests={handleIncrementGuests}
                              />


                        </Box>
              )}

            </Stack>





          <Stack spacing={3} >


            {startDate && endDate && (
              <>
                <Box display="flex">
                  <Typography component="span" variant="subtitle0" sx={{ flexGrow: 1 }}>

                    {t('TotalDays')}
                  </Typography>

                  <Box sx={{ textAlign: 'right' }}>
                    <Typography
                      component="span"
                      variant="subtitle0"
                      sx={{ display: 'block', color: 'error.main' }}
                    >
                      {totalDays} {t('Day')}
                    </Typography>
                  </Box>
                </Box>

                <Box display="flex">
                  <Typography component="span" variant="subtitle0" sx={{ flexGrow: 1 }}>

                    {t('Total')}
                  </Typography>

                  <Box sx={{ textAlign: 'right' }}>
                    <Typography
                      component="span"
                      variant="subtitle0"
                      sx={{ display: 'block', color: 'error.main' }}
                    >




                      <ProductPriceSample

                        price={totalPrice}


                        sx={{ typography: 'subtitle0' }}

                      />

                    </Typography>
                    <Typography variant="caption" sx={{ fontStyle: 'italic' }}>
                      (VAT included if applicable)
                    </Typography>
                  </Box>
                </Box>
              </>
            )}


            <Button

              // href={`${paths.travel.checkout}/${category}/${url}`}

              size="large"
              variant="contained"
              color="primary"
              onClick={() => {

                // sessionStorage.setItem('startDate', startDate);

                // sessionStorage.setItem('endDate', endDate);


                const formattedPhone = phone.startsWith('+') ? phone : `+212${phone.replace(/^0/, '')}`;
                const message = encodeURIComponent(`Hello, I'm contacting you about this listing on RENTS.ma : "${title}" - https://rents.ma${getHref()}`);

                window.open(`https://wa.me/${formattedPhone}?text=${message}`, '_blank');


              }}
              sx={{ typography: 'subtitle0', mt: 2,  py: 3.5 }}
            >

              {t(action)} ( <ProductPrice

                    price={price}

                    per={per}
                    sx={{ typography: 'subtitle0' }}

                    /> )
            </Button>
          </Stack>


        </Stack>





    </Card>
  );
}



ListingForm.propTypes = {
  tour: PropTypes.shape({
    attributes: PropTypes.shape({
      price: PropTypes.number.isRequired,
      phone: PropTypes.string.isRequired,

      title: PropTypes.string.isRequired,

      city: PropTypes.string.isRequired,
      jobtype: PropTypes.string.isRequired,

      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      per: PropTypes.string.isRequired,

      startdate: PropTypes.string.isRequired,
      enddate: PropTypes.string.isRequired,
      reservations: PropTypes.arrayOf(
        PropTypes.shape({
          start: PropTypes.string.isRequired,
          end: PropTypes.string.isRequired,
        })
      ).isRequired,
    }).isRequired,
  }).isRequired,
  action: PropTypes.string.isRequired,

};
