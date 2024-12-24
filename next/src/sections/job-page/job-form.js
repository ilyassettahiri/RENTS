'use client';

import { useState, useCallback , useMemo} from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import PropTypes from 'prop-types';

import { fDate } from 'src/utils/format-time';


import { paths as getPaths } from 'src/routes/paths';

import ProductPrice from 'src/sections/store/common/product-price';
import ProductPriceSample from 'src/sections/store/common/product-price-sample';


import FilterTime from 'src/sections/components/listings/filters/filter-time';
import FilterGuests from 'src/sections/components/listings/filters/filter-guests';

export default function JobForm({ tour, action = 'Reserve' }) {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const { t } = useTranslation();

  const { i18n } = useTranslation();
  const paths = useMemo(() => getPaths(i18n.language), [i18n.language]);

  const { attributes } = tour;
  const { price,per, category, url, startdate, enddate, reservations } = attributes;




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
                <Typography sx={{ typography: 'h5' }}>Salary</Typography>
                <ProductPrice
                  price={price}
                  per={per}
                  sx={{ typography: 'h5' }}
                />
              </Stack>





              <Stack spacing={3} >

                  <Divider sx={{ borderStyle: 'dashed', my: 1 }} />

                  <Button
                    href={`${paths.travel.checkout}/${category}/${url}`}
                    size="large"
                    variant="contained"
                    color="primary"

                    sx={{ typography: 'subtitle1', mt: 0.5 }}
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
