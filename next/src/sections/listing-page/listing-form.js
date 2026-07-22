'use client';

import PropTypes from 'prop-types';
import { useState, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';

import ProductPrice from 'src/sections/store/common/product-price';
import ProductPriceSample from 'src/sections/store/common/product-price-sample';
import FilterGuests from 'src/sections/components/listings/filters/filter-guests';

// Dynamic import with modern skeleton placeholder
const FilterTime = dynamic(
  () => import('src/sections/components/listings/filters/filter-time'),
  {
    ssr: false,
    loading: () => (
      <Box
        sx={{
          height: 54,
          borderRadius: 2,
          bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
        }}
      />
    ),
  }
);

// ----------------------------------------------------------------------

export default function ListingForm({ tour, action = 'Book Now' }) {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [guests, setGuests] = useState({ adults: 1, children: 0 });

  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  const { attributes } = tour;
  const {
    price,
    per,
    category,
    url,
    startdate,
    enddate,
    reservations = [],
  } = attributes;

  // Memoize disabled date ranges
  const disabledDateRanges = useMemo(
    () =>
      reservations.map((reservation) => ({
        start: new Date(reservation.start),
        end: new Date(reservation.end),
      })),
    [reservations]
  );

  // Date range picker handler
  const handleChangeDepartureDay = useCallback((newValue) => {
    if (Array.isArray(newValue) && newValue.length === 2) {
      setStartDate(newValue[0] ? newValue[0].toISOString() : null);
      setEndDate(newValue[1] ? newValue[1].toISOString() : null);
    }
  }, []);

  // Guest counters
  const handleIncrementGuests = useCallback((guest) => {
    setGuests((prev) => ({
      ...prev,
      [guest]: prev[guest] + 1,
    }));
  }, []);

  const handleDecreaseGuests = useCallback((guest) => {
    setGuests((prev) => ({
      ...prev,
      [guest]: Math.max(0, prev[guest] - 1),
    }));
  }, []);

  // Price calculations
  const totalDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const diff = new Date(endDate) - new Date(startDate);
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [startDate, endDate]);

  const totalPrice = useMemo(() => totalDays * price, [totalDays, price]);

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: (theme) => `0 12px 32px ${alpha(theme.palette.common.black, 0.08)}`,
        border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
        overflow: 'hidden',
      }}
    >
      {/* Rate Header */}
      <Box
        sx={{
          p: 3,
          pb: 2.5,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
          borderBottom: (theme) => `1px dashed ${alpha(theme.palette.grey[500], 0.2)}`,
          textAlign: 'center',
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            fontSize: '0.7rem',
          }}
        >
          {t('Rental Rate') || 'Rental Rate'}
        </Typography>

        <Box sx={{ mt: 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ProductPrice price={price} per={per} sx={{ typography: 'h2', fontWeight: 800 }} />
        </Box>
      </Box>

      {/* Form Content */}
      <Stack spacing={3} sx={{ p: 3 }}>
        {/* Unified Input Box */}
        <Stack
          spacing={1.5}
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            bgcolor: (theme) => alpha(theme.palette.grey[500], 0.04),
            border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.16)}`,
          }}
        >
          {/* Date Range Selector */}
          <Box>
            <Typography
              variant="caption"
              sx={{
                mb: 0.75,
                display: 'block',
                fontWeight: 600,
                color: 'text.secondary',
              }}
            >
              {t('Select Dates') || 'Select Dates'}
            </Typography>
            <FilterTime
              departureDay={[startDate, endDate]}
              onChangeDepartureDay={handleChangeDepartureDay}
              minDate={new Date(startdate)}
              maxDate={new Date(enddate)}
              disabledDateRanges={disabledDateRanges}
              sx={{
                borderRadius: 1.5,
                bgcolor: 'background.paper',
                border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
              }}
            />
          </Box>

          {/* Guest Selector (If applicable) */}
          {category !== 'services' && (
            <Box>
              <Typography
                variant="caption"
                sx={{
                  mb: 0.75,
                  display: 'block',
                  fontWeight: 600,
                  color: 'text.secondary',
                }}
              >
                {t('Guests') || 'Guests'}
              </Typography>
              <Box
                sx={{
                  p: 1,
                  px: 1.5,
                  borderRadius: 1.5,
                  bgcolor: 'background.paper',
                  border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
                }}
              >
                <FilterGuests
                  guests={guests}
                  onDecreaseGuests={handleDecreaseGuests}
                  onIncrementGuests={handleIncrementGuests}
                />
              </Box>
            </Box>
          )}
        </Stack>

        {/* Price Calculation Receipt */}
        {startDate && endDate && (
          <Stack
            spacing={1.5}
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.02),
              border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                {t('TotalDays') || 'Duration'}
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {totalDays} {totalDays > 1 ? t('Days') || 'Days' : t('Day') || 'Day'}
              </Typography>
            </Stack>

            <Divider sx={{ borderStyle: 'dashed', my: 0.5 }} />

            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {t('Total') || 'Total'}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', fontStyle: 'italic', display: 'block' }}
                >
                  (VAT included if applicable)
                </Typography>
              </Box>

              <Typography variant="title1" sx={{ color: 'primary.main', fontWeight: 800 }}>
                <ProductPriceSample price={totalPrice} />
              </Typography>
            </Stack>
          </Stack>
        )}

        {/* CTA Button */}
        <Button
          href={`${paths.travel.checkout}/${category}/${url}`}
          size="large"
          variant="contained"
          color="primary"
          onClick={() => {
            if (startDate) sessionStorage.setItem('startDate', startDate);
            if (endDate) sessionStorage.setItem('endDate', endDate);
          }}
          sx={{
            height: 52,
            borderRadius: 2,
            fontSize: '1rem',
            fontWeight: 700,
            textTransform: 'none',
            boxShadow: (theme) => `0 8px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              boxShadow: (theme) => `0 12px 24px ${alpha(theme.palette.primary.main, 0.4)}`,
              transform: 'translateY(-1px)',
            },
            '&:active': {
              transform: 'scale(0.98)',
            },
          }}
        >
          {t(action)}
        </Button>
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
      ),
    }).isRequired,
  }).isRequired,
  action: PropTypes.string,
};
