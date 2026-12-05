'use client';

import { useState, useEffect, useCallback } from 'react';
import { useFormContext } from 'react-hook-form';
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
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import { alpha } from '@mui/material/styles';

import ProductPriceSample from 'src/sections/store/common/product-price-sample';
import ProductPrice from 'src/sections/store/common/product-price';
import { capitalizeFirstLetter } from 'src/utils/format-time';
import TextMaxLine from 'src/components/text-max-line';
import Iconify from 'src/components/iconify';
import { useTranslate } from 'src/locales/use-locales';
import { formatMad, isPerBooking, rentalTotal, startsOnSite } from 'src/utils/price-display';

export default function CheckOutSummary({ tour, departureDay, guests = 1, isSubmitting, datesValid = true }) {
  const { t, currentLang } = useTranslate();

  const { attributes } = tour || {};
  const { title, price, picture, url, per, category, city } = attributes || {};
  const lang = currentLang?.value || 'en';
  // Per hour / tour / trip: one date, price counted once (same rule as the listing form and the API)
  const perBooking = isPerBooking(per);
  // back to the listing's booking box to pick dates (services have no category in the path)
  const listingHref = city && url
    ? `/${lang}/${city}/${category === 'services' ? '' : `${category}/`}${url}#booking-form`
    : `/${lang}`;

  const [discountCode, setDiscountCode] = useState('');
  const [discountValue, setDiscountValue] = useState(0);
  const [discountType, setDiscountType] = useState('percentage');
  // The accepted code is kept in the checkout form so it is sent with the booking (it wasn't:
  // the customer saw the reduced total and the booking was saved at full price).
  const formContext = useFormContext();
  let discountLabel = '—';
  if (discountValue) {
    discountLabel = discountType === 'fixed' ? `-${formatMad(discountValue, lang)}` : `-${discountValue}%`;
  }
  const setAppliedCode = useCallback(
    (code) => formContext?.setValue?.('discountCode', code),
    [formContext]
  );
  const [error, setError] = useState(null);

  const [subtotal, setSubtotal] = useState(price || 0);
  const [discountedPrice, setDiscountedPrice] = useState(subtotal);

  useEffect(() => {
    if (!departureDay?.[0] || !departureDay?.[1]) return;

    const timeDiff = departureDay[1].getTime() - departureDay[0].getTime();
    const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) || 1;

    // weekly / monthly price per day from 7 / 30 days, like the booking saved by the API
    const calculatedSubtotal = perBooking ? price : rentalTotal(attributes, days);
    setSubtotal(calculatedSubtotal);
    // Same rule as the server: a percentage (max 100) or a fixed amount, never below 0
    const discounted = discountType === 'fixed'
      ? calculatedSubtotal - discountValue
      : calculatedSubtotal * (1 - Math.min(Math.max(discountValue, 0), 100) / 100);
    setDiscountedPrice(Math.max(0, Math.round(discounted * 100) / 100));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [departureDay, discountValue, discountType, price, perBooking, attributes?.weekly_price, attributes?.monthly_price]);

  const applyDiscount = useCallback(async () => {
    const formData = new FormData();
    const code = discountCode.trim();
    if (!code) return;
    formData.append('discount_code', code);
    formData.append('url', url);
    formData.append('amount', String(subtotal || 0));

    try {
      const response = await CrudService.checkDiscountFront(formData);
      setDiscountValue(Number(response.discount_value) || 0);
      setDiscountType(response.discount_type === 'fixed' ? 'fixed' : 'percentage');
      setAppliedCode(code);
      setError(null);
    } catch (err) {
      setDiscountValue(0);
      setAppliedCode('');
      // The site's HTTP helper throws the response body ({ error }), not an axios error, so the
      // reason was never shown ("An error occurred" for every refused code).
      setError(t(err?.error || err?.response?.data?.error || 'This code could not be applied.'));
    }
  }, [discountCode, url, subtotal, setAppliedCode, t]);

  if (!tour || !attributes) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="subtitle2" color="text.secondary">
          {t('Loading order summary details...')}
        </Typography>
      </Box>
    );
  }

  const formattedStartDate = departureDay?.[0]
    ? new Date(departureDay[0]).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
    : '';
  const formattedEndDate = departureDay?.[1]
    ? new Date(departureDay[1]).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
    : '';

  // No total until the dates are chosen: it showed one day's price as "Total" (and kept an old
  // total after the dates were cleared) next to "Choose your dates first".
  const priceOrDash = (value, sx) =>
    datesValid ? (
      <ProductPriceSample price={value} sx={sx} />
    ) : (
      <Typography sx={{ ...sx, color: 'text.disabled' }}>—</Typography>
    );

  const renderFinancials = (
    <Stack spacing={2} sx={{ pt: 2 }}>
      {/* Subtotal and discount only once a code is applied: without one they repeated the total
          and showed an empty "Discount —" line. */}
      {!!discountValue && (
        <>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('Subtotal')}
        </Typography>
        {priceOrDash(subtotal, { typography: 'subtitle2' })}
      </Stack>

      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('Discount')}
        </Typography>
        {/* No code: the same grey dash as the empty prices (a black "-" read like a minus sign) */}
        <Typography variant="subtitle2" sx={{ color: discountValue ? 'success.main' : 'text.disabled' }}>
          {discountLabel}
        </Typography>
      </Stack>

      <Divider sx={{ borderStyle: 'dashed' }} />
        </>
      )}

      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          {t('Total')}
        </Typography>
        {priceOrDash(discountedPrice, { typography: 'h6', color: 'primary.main' })}
      </Stack>

      <Box sx={{ pt: 1 }}>
        <TextField
          fullWidth
          size="small"
          // No label: without this the filled field kept the label's room and the text sat low,
          // below the "Apply" button
          hiddenLabel
          placeholder={t('Discount code')} // "Discount code / Coupon" was cut off on phones
          inputProps={{ 'aria-label': t('Discount code') }}
          value={discountCode}
          onChange={(e) => {
            setDiscountCode(e.target.value);
            // A changed code is no longer the applied one: back to the full price until "Apply"
            if (discountValue) {
              setDiscountValue(0);
              setAppliedCode('');
            }
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Button color="primary" onClick={applyDiscount} sx={{ fontWeight: 700, px: 2 }}>
                  {t('Apply')}
                </Button>
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': { borderRadius: 1.5 },
          }}
        />
      </Box>

      {error && (
        <Typography variant="caption" color="error">
          {error}
        </Typography>
      )}
    </Stack>
  );

  return (
    <Card
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 3,
        border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.16)}`,
        boxShadow: (theme) => `0 8px 24px ${alpha(theme.palette.common.black, 0.06)}`,
      }}
    >
      <Typography variant="h6" component="h2" sx={{ fontWeight: 800, mb: 2.5 }}>
        {t('Booking Summary')}
      </Typography>

      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Avatar
          variant="rounded"
          alt={title}
          src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${picture}`}
          sx={{ width: 72, height: 72, borderRadius: 2 }}
        />
        <Stack spacing={0.5} sx={{ minWidth: 0, flex: 1 }}>
          <TextMaxLine sx={{ typography: 'subtitle1', fontWeight: 700 }} line={1}>
            {capitalizeFirstLetter(title)}
          </TextMaxLine>
          <ProductPrice price={price} per={per} category={category} sx={{ typography: 'caption' }} />
        </Stack>
      </Stack>


        <Box
          sx={{
            p: 2,
            mb: 2,
            borderRadius: 2,
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
            border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            {/* Rental Dates Box */}
            <Box>
              <Typography
                variant="caption"
                sx={{ color: 'primary.main', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}
              >
                {perBooking ? t('Date') : t('Rental Dates')}
              </Typography>
              {datesValid ? (
                <Typography variant="subtitle2" sx={{ color: 'text.primary', fontWeight: 700, mt: 0.5 }}>
                  {perBooking ? formattedStartDate : `${formattedStartDate} — ${formattedEndDate}`}
                </Typography>
              ) : (
                <Typography
                  component="a"
                  href={listingHref}
                  variant="subtitle2"
                  sx={{ color: 'error.main', fontWeight: 700, mt: 0.5, display: 'block' }}
                >
                  {perBooking ? t('Choose a date first') : t('Choose your dates first')} →
                </Typography>
              )}
            </Box>

            {/* Guests Box */}
            {category !== 'services' && (
              <Box sx={{ textAlign: 'right' }}>
                <Typography
                  variant="caption"
                  sx={{ color: 'primary.main', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}
                >
                  {t('Persons')}
                </Typography>
                <Typography variant="subtitle2" sx={{ color: 'text.primary', fontWeight: 700, mt: 0.5 }}>
                  {t('personCount', { count: guests })}
                </Typography>
              </Box>
            )}
          </Stack>
        </Box>


      {renderFinancials}

      <LoadingButton
        type="submit"
        size="large"
        variant="contained"
        color="primary"
        loading={isSubmitting}
        disabled={!datesValid}
        fullWidth
        sx={{
          mt: 3,
          py: 1.5,
          borderRadius: 2,
          fontWeight: 800,
          fontSize: '1rem',
          boxShadow: (theme) => `0 8px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
        }}
      >
        {t('Complete Booking')}
      </LoadingButton>

      {/* Reassurance under the button: who the traveller books with and how it works */}
      <Box sx={{ mt: 3, pt: 2.5, borderTop: (theme) => `1px dashed ${theme.palette.divider}` }}>
        {attributes.seller?.name && (
          // Label above, full company name below: on phones the name was cut ("Scooters Ta…").
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 2, rowGap: 0.25 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', width: 1 }}>
              {t('You book with')}
            </Typography>
            <Typography variant="subtitle2" sx={{ minWidth: 0, wordBreak: 'break-word' }}>
              {attributes.seller.name}
            </Typography>
            {attributes.seller.verified && (
              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'primary.main', flexShrink: 0 }}>
                <Iconify icon="solar:verified-check-bold" width={16} />
                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                  {t('verifiedCompany')}
                </Typography>
              </Stack>
            )}
          </Stack>
        )}
        <Stack spacing={1.25}>
          {[
            // Activities, tours and services have a start, not a pickup
            { icon: 'solar:calendar-mark-bold-duotone', text: t(startsOnSite(category) ? 'Free cancellation up to 24 hours before the start' : 'Free cancellation up to 24 hours before pickup') },
            { icon: 'solar:hand-money-bold-duotone', text: t(startsOnSite(category) ? 'Nothing to pay online: you pay the company on site.' : 'Nothing to pay online: you pay the company at pickup.') },
            { icon: 'solar:letter-bold-duotone', text: t('Your booking summary is sent to your email.') },
          ].map((item) => (
            <Stack key={item.text} direction="row" spacing={1.25} alignItems="flex-start">
              <Iconify icon={item.icon} width={18} sx={{ color: 'success.main', flexShrink: 0, mt: '1px' }} />
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                {item.text}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Box>
    </Card>
  );
}

CheckOutSummary.propTypes = {
  isSubmitting: PropTypes.bool,
  guests: PropTypes.number,
  departureDay: PropTypes.arrayOf(PropTypes.instanceOf(Date)),
  datesValid: PropTypes.bool,
  tour: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string.isRequired,
      price: PropTypes.number.isRequired,
      picture: PropTypes.string.isRequired,
      per: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      seller: PropTypes.shape({ name: PropTypes.string, verified: PropTypes.bool }),
    }).isRequired,
  }),
};
