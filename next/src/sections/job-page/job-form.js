'use client';

import { useState, useCallback } from 'react';
import { useTranslate } from 'src/locales/use-locales';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import PropTypes from 'prop-types';

import { fDate } from 'src/utils/format-time';


import { paths as getPaths } from 'src/routes/paths';

import ProductPrice from 'src/sections/store/common/product-price';


export default function JobForm({ tour, action = 'Reserve' }) {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);



    const {t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const { attributes } = tour;
  const { price,per,city,jobtype, title,phone, category, url, startdate, enddate, reservations } = attributes;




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






  const totalDays = startDate && endDate ? (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24) : 0;
  const totalPrice = totalDays * price;

  return (
    <Card>
      <Stack spacing={3} sx={{ px: 2, py: 2 }}>


              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Typography sx={{ typography: 'h1' }}>Salary</Typography>
                <ProductPrice
                  price={price}
                  per={per}
                  sx={{ typography: 'h1' }}
                />
              </Stack>





              <Stack spacing={3} >

                  <Divider sx={{ borderStyle: 'dashed', my: 1 }} />

                  <Button
                    // href={`${paths.travel.checkout}/${category}/${url}`}
                    size="large"
                    variant="contained"
                    color="primary"

                    sx={{ typography: 'subtitle1', mt: 0.5, py: 3.5 }}

                    onClick={() => {




                      const formattedPhone = phone.startsWith('+') ? phone : `+212${phone.replace(/^0/, '')}`;
                      const message = encodeURIComponent(`Hello, I'm contacting you about this listing on RENTS.ma : "${title}" - https://rents.ma${getHref()}`);

                      window.open(`https://wa.me/${formattedPhone}?text=${message}`, '_blank');


                    }}

                  >

                    {t(action)}
                  </Button>


                  <Stack direction="row" alignItems="center" justifyContent="center" spacing={1}>
                    <Typography sx={{ typography: 'subtitle2' }}>
                      Expiration date:
                    </Typography>
                    <Typography sx={{ typography: 'subtitle2', color: 'primary.main' }}>
                      {fDate(enddate)}
                    </Typography>
                  </Stack>



              </Stack>





      </Stack>




    </Card>
  );
}



JobForm.propTypes = {
  tour: PropTypes.shape({
    attributes: PropTypes.shape({
      price: PropTypes.number.isRequired,
      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      per: PropTypes.string.isRequired,

       phone: PropTypes.string.isRequired,

            title: PropTypes.string.isRequired,

            city: PropTypes.string.isRequired,
            jobtype: PropTypes.string.isRequired,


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
