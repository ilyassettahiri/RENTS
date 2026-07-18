'use client';

import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import CrudService from 'src/services/cruds-service';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import Button from '@mui/material/Button';
import ProductPriceSample from 'src/sections/store/common/product-price-sample';
import ProductPrice from 'src/sections/store/common/product-price';
import { capitalizeFirstLetter } from 'src/utils/format-time';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import TextMaxLine from 'src/components/text-max-line';

export default function CheckOutSummary({
  tour,
  departureDay,
  isSubmitting,
}) {
  const { attributes } = tour || {};
  const { title, price, picture, url, per, category } = attributes || {};

  const [discountCode, setDiscountCode] = useState('');
  const [discountValue, setDiscountValue] = useState(0);
  const [error, setError] = useState(null);

  const [subtotal, setSubtotal] = useState(price || 0);
  const [discountedPrice, setDiscountedPrice] = useState(subtotal);

  // 🛡️ SECURITY & SPEED: Calculate final parameters locally based on locked parent variables
  useEffect(() => {
    if (!departureDay?.[0] || !departureDay?.[1]) return;

    const timeDiff = departureDay[1].getTime() - departureDay[0].getTime();
    const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) || 1;

    const calculatedSubtotal = price * days;
    setSubtotal(calculatedSubtotal);
    setDiscountedPrice(calculatedSubtotal - (calculatedSubtotal * discountValue) / 100);
  }, [departureDay, discountValue, price]);

  const applyDiscount = useCallback(async () => {
    const formData = new FormData();
    formData.append('discount_code', discountCode);
    formData.append('url', url);

    try {
      const response = await CrudService.checkDiscountFront(formData);
      setDiscountValue(response.discount_value || 0);
      setError(null);
    } catch (err) {
      setDiscountValue(0);
      setError(err.response?.data?.error || 'An error occurred');
    }
  }, [discountCode, url]);

  if (!tour || !attributes) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="subtitle2" color="text.secondary">Loading order summary details...</Typography>
      </Box>
    );
  }

  // Format presentation dates cleanly
  const formattedStartDate = departureDay?.[0] ? new Date(departureDay[0]).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : '';
  const formattedEndDate = departureDay?.[1] ? new Date(departureDay[1]).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : '';

  const renderFinancials = (
    <Stack spacing={2} sx={{ pt: 3 }}>
      <Box display="flex">
        <Typography component="span" variant="body2" sx={{ flexGrow: 1, color: 'text.secondary' }}>
          Sub total
        </Typography>
        <ProductPriceSample price={subtotal} sx={{ typography: 'subtitle1' }} />
      </Box>

      <Box display="flex">
        <Typography component="span" variant="body2" sx={{ flexGrow: 1, color: 'text.secondary' }}>
          Discount
        </Typography>
        <Typography component="span" variant="subtitle2">
          {discountValue ? `${discountValue}%` : '-'}
        </Typography>
      </Box>

      <Divider sx={{ borderStyle: 'dashed' }} />

      <Box display="flex">
        <Typography component="span" variant="subtitle1" sx={{ flexGrow: 1 }}>
          Total
        </Typography>
        <Box sx={{ textAlign: 'right' }}>
          <ProductPriceSample price={discountedPrice} sx={{ typography: 'subtitle1', color: 'error.main' }} />
        </Box>
      </Box>

      <TextField
        fullWidth
        placeholder="Discount codes / Gifts"
        value={discountCode}
        onChange={(e) => setDiscountCode(e.target.value)}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <Button color="primary" onClick={applyDiscount}>
                Apply
              </Button>
            </InputAdornment>
          ),
        }}
      />

      {error && (
        <Typography variant="body2" color="error">
          {error}
        </Typography>
      )}
    </Stack>
  );

  const content = category === 'jobs' ? (
    <Stack spacing={3} sx={{ p: 3 }}>
      <Divider sx={{ borderStyle: 'dashed' }} />
      <LoadingButton type="submit" size="large" variant="contained" color="primary" loading={isSubmitting} sx={{ mt: 2 }}>
        Apply now
      </LoadingButton>
    </Stack>
  ) : (
    <>
      <Stack sx={{ px: 2, py: 4, pb: 3 }}>
        {/* 🔒 FIXED DESIGN WIN: Interactive pickers removed to safeguard booking state flow consistency */}
        <Stack
          spacing={1}
          sx={{
            p: 2.5,
            borderRadius: 2,
            bgcolor: 'background.neutral',
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 'bold', textTransform: 'uppercase' }}>
            Rental Period
          </Typography>
          <Typography variant="subtitle2" sx={{ color: 'text.primary' }}>
            {formattedStartDate} — {formattedEndDate}
          </Typography>
        </Stack>

        {renderFinancials}
      </Stack>

      <Stack spacing={3} sx={{ p: 3 }}>
        <LoadingButton type="submit" size="large" variant="contained" color="primary" loading={isSubmitting}>
          Complete Booking
        </LoadingButton>
      </Stack>
    </>
  );

  return (
    <Card>
      <Box sx={{ px: 2, py: 4, pb: 0, gap: 3, display: 'grid', gridTemplateColumns: '1fr' }}>
        <Stack spacing={2} direction="row" alignItems="center">
          <Avatar
            variant="rounded"
            alt={title}
            src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${picture}`}
            sx={{ width: 70, height: 70 }}
          />
          <Stack spacing={1}>
            <TextMaxLine sx={{ typography: 'bodyh6' }} line={1}>
              {capitalizeFirstLetter(title)}
            </TextMaxLine>
            <ProductPrice price={price} per={per} sx={{ typography: 'caption' }} />
          </Stack>
        </Stack>
      </Box>

      {content}
    </Card>
  );
}

CheckOutSummary.propTypes = {
  isSubmitting: PropTypes.bool,
  departureDay: PropTypes.arrayOf(PropTypes.instanceOf(Date)),
  tour: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string.isRequired,
      price: PropTypes.number.isRequired,
      picture: PropTypes.string.isRequired,
      per: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
    }).isRequired,
  }),
};
