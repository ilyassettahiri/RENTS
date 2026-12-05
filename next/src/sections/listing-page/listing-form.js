'use client';

import PropTypes from 'prop-types';
import { useState, useCallback, useMemo, useEffect } from 'react';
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
import { fDate } from 'src/utils/format-time';
import { formatMad, rentalTotal, dailyRateFor, isPerBooking, startsOnSite, longStayPrices, WEEKLY_FROM_DAYS, MONTHLY_FROM_DAYS } from 'src/utils/price-display';
import { LISTING_DATES_KEY } from 'src/utils/whatsapp';
import { trackEvent } from 'src/utils/analytics';

import ProductPrice from 'src/sections/store/common/product-price';
import ProductPriceSample from 'src/sections/store/common/product-price-sample';
import FilterGuests from 'src/sections/components/listings/filters/filter-guests';

// Dynamic import with modern skeleton placeholder
// Stays get arrival / departure dates, the rest pickup / return
const STAY_CATEGORIES = ['apartments', 'villas', 'riads'];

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
  // "Choose your dates" hint when Book Now is pressed without dates
  const [needDates, setNeedDates] = useState(false);

  // Stored strictly as a numeric value (e.g., 1 person)
  const [guests, setGuests] = useState(1);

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

  // Per hour / tour / trip: one date, price counted once (see isPerBooking)
  const perBooking = isPerBooking(per);
  // Date field labels: arrival / departure for stays, start / end on site, pickup / return otherwise
  let dateLabels = 'rental';
  if (STAY_CATEGORIES.includes(category)) dateLabels = 'stay';
  else if (startsOnSite(category)) dateLabels = 'event';
  const hourly = String(per).toLowerCase() === 'hour';

  // Memoize disabled date ranges
  const disabledDateRanges = useMemo(
    () =>
      reservations.map((reservation) => ({
        start: new Date(reservation.start),
        end: new Date(reservation.end),
      })),
    [reservations]
  );

  // Visitors compare several listings: pre-fill the dates they chose on the previous one (this
  // visit only), unless they are in the past or already booked here. Separate keys from the
  // checkout ones, which are only written by "Book Now".
  useEffect(() => {
    // A rental range from browsing scooters means nothing for a transfer or a ride.
    if (perBooking) return;
    try {
      const savedStart = sessionStorage.getItem('browseStartDate');
      const savedEnd = sessionStorage.getItem('browseEndDate');
      if (!savedStart || !savedEnd) return;
      const s = new Date(savedStart);
      const e = new Date(savedEnd);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || s < today || e <= s) return;
      const overlaps = disabledDateRanges.some((r) => s <= r.end && e >= r.start);
      if (overlaps) return;
      setStartDate(s.toISOString());
      setEndDate(e.toISOString());
    } catch (err) {
      // sessionStorage can be unavailable (private mode): just start empty.
    }
    // Only on first render of this listing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The dates shown in this booking box, for the WhatsApp button of this page: its first message
  // then says which days are asked about (see chosenListingDates in utils/whatsapp.js).
  useEffect(() => {
    try {
      if (startDate && (endDate || perBooking)) {
        sessionStorage.setItem(
          LISTING_DATES_KEY,
          JSON.stringify({ path: window.location.pathname, start: startDate, end: endDate, single: perBooking })
        );
      } else {
        sessionStorage.removeItem(LISTING_DATES_KEY);
      }
    } catch (err) {
      // storage unavailable: the message is sent without dates
    }
  }, [startDate, endDate, perBooking]);

  // Date range picker handler
  const handleChangeDepartureDay = useCallback((newValue) => {
    if (Array.isArray(newValue) && newValue.length === 2) {
      const start = newValue[0] ? newValue[0].toISOString() : null;
      const end = newValue[1] ? newValue[1].toISOString() : null;
      setStartDate(start);
      setEndDate(end);
      try {
        if (start && end && !perBooking) {
          sessionStorage.setItem('browseStartDate', start);
          sessionStorage.setItem('browseEndDate', end);
        }
      } catch (err) {
        // ignore: remembering dates is only a convenience
      }
    }
  }, [perBooking]);

  // Numeric person handlers
  // Persons were unlimited here ("+" bypassed the counter's maximum): a scooter could be booked
  // for 30 people. Cap by the listing's own capacity, 2 on scooters/motorcycles, 20 otherwise.
  const maxGuests = useMemo(() => {
    const specs = attributes.specifications || {};
    const capacity = [specs.seats, specs.passengers, specs.capacity]
      .map((v) => parseInt(v, 10))
      .find((n) => Number.isFinite(n) && n > 0);
    if (capacity) return Math.min(capacity, 50);
    if (['motorcycles', 'scooters'].includes(attributes.category)) return 2;
    return 20;
  }, [attributes.specifications, attributes.category]);

  const handleIncrementGuests = useCallback(() => {
    setGuests((prev) => Math.min(maxGuests, prev + 1));
  }, [maxGuests]);

  const handleDecreaseGuests = useCallback(() => {
    setGuests((prev) => Math.max(1, prev - 1));
  }, []);

  const handleChangeGuests = useCallback((val) => {
    setGuests(val);
  }, []);

  // Price calculations
  const totalDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const diff = new Date(endDate) - new Date(startDate);
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [startDate, endDate]);

  // Weekly / monthly price per day from 7 / 30 days when the company set one (same rule as the API)
  const longStay = longStayPrices(attributes);
  const appliedRate = dailyRateFor(attributes, totalDays);
  const totalPrice = useMemo(
    () => (perBooking ? price : rentalTotal(attributes, totalDays)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [perBooking, totalDays, price, attributes.weekly_price, attributes.monthly_price, per]
  );

  // The company's booking dates are over (end date before today): the calendar had no day left to
  // pick and the checkout refuses later dates, so say so instead of an empty calendar. Worked out
  // after the page loads, so a cached page and the visitor's clock can't disagree.
  const [datesEnded, setDatesEnded] = useState(false);
  useEffect(() => {
    const last = String(enddate || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(last)) return;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    setDatesEnded(last < today);
  }, [enddate]);

  // The seller paused this listing (API "bookable": false): say so instead of the booking form.
  // The page itself stays reachable for old links and search engines.
  const paused = tour?.attributes?.bookable === false;
  if (paused || datesEnded) {
    return (
      <Card
        sx={{
          borderRadius: 3,
          p: 4,
          textAlign: 'center',
          border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
        }}
      >
        <Typography variant="h5" sx={{ mb: 1 }}>
          {paused ? t('Currently unavailable') : t('No dates available')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {paused
            ? t('This rental is not taking bookings at the moment. Please choose another one nearby.')
            : t('This listing has no dates open for booking at the moment. Please choose another one nearby.')}
        </Typography>
      </Card>
    );
  }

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

        <Box sx={{ mt: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ProductPrice price={price} per={per} category={category} sx={{ typography: 'h2', fontWeight: 800 }} />
        </Box>

        {/* Cheaper price per day for long rentals, when the company set one */}
        {(longStay.weekly !== null || longStay.monthly !== null) && (
          <Stack spacing={0.25} sx={{ mt: 1, px: 2, textAlign: 'center' }}>
            {longStay.weekly !== null && (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t('longStayFrom', { price: formatMad(longStay.weekly, currentLang.value, attributes.currency), days: WEEKLY_FROM_DAYS })}
              </Typography>
            )}
            {longStay.monthly !== null && (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t('longStayFrom', { price: formatMad(longStay.monthly, currentLang.value, attributes.currency), days: MONTHLY_FROM_DAYS })}
              </Typography>
            )}
          </Stack>
        )}




      {/* Form Content */}
      <Stack spacing={5} sx={{ px: 2, py:4 }}>

        <Divider sx={{ borderStyle: 'dashed', }} />
        {/* Unified Input Box */}
        <Stack
          spacing={3}

        >
          {/* Date Range Selector */}
          <Box>
            <Typography
              variant="caption"
              sx={{
                mb: 2,
                display: 'block',
                fontWeight: 600,
                color: 'text.secondary',
              }}
            >
              {perBooking ? t('Choose a date') : t('Select Dates') || 'Select Dates'}
            </Typography>
            {needDates && (!startDate || !endDate || new Date(endDate) <= new Date(startDate)) && (
              <Typography variant="caption" sx={{ color: 'error.main', display: 'block', mb: 1, fontWeight: 600 }}>
                {perBooking
                  ? t('Choose a date to continue.')
                  : t(startsOnSite(category) ? 'Choose your start and end dates to continue.' : 'Choose your pickup and return dates to continue.')}
              </Typography>
            )}
            <FilterTime
              departureDay={[startDate, endDate]}
              onChangeDepartureDay={handleChangeDepartureDay}
              minDate={new Date(startdate)}
              maxDate={new Date(enddate)}
              disabledDateRanges={disabledDateRanges}
              singleDate={perBooking}
              dateLabels={dateLabels}
              sx={{
                borderRadius: 1.5,
                bgcolor: 'background.paper',
                border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
              }}
            />
          </Box>


            <Box>
              <Typography
                variant="caption"
                sx={{
                  mb: 2,
                  display: 'block',
                  fontWeight: 600,
                  color: 'text.secondary',
                }}
              >
                {t('Persons') || 'Persons'}
              </Typography>
              <Box
                sx={{
                  p: 0.5,
                  borderRadius: 1.5,
                  bgcolor: 'background.paper',
                  border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
                }}
              >
                <FilterGuests
                  guests={guests}
                  onDecreaseGuests={handleDecreaseGuests}
                  onIncrementGuests={handleIncrementGuests}
                  onChangeGuests={handleChangeGuests}
                  minGuests={1}
                  maxGuests={maxGuests}
                />
              </Box>
            </Box>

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
                {perBooking ? t('Date') : t('TotalDays') || 'Duration'}
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {perBooking
                  ? fDate(startDate, 'DD/MM/YYYY', currentLang.value)
                  : t('dayCount', { count: totalDays })}
              </Typography>
            </Stack>

            {!perBooking && appliedRate.tier && (
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                  {appliedRate.tier === 'monthly' ? t('longStayMonthlyRate') : t('longStayWeeklyRate')}
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'success.main' }}>
                  {t('longStayPerDay', { price: formatMad(appliedRate.rate, currentLang.value, attributes.currency) })}
                </Typography>
              </Stack>
            )}

            <Divider sx={{ borderStyle: 'dashed', my: 0.5 }} />

            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {hourly ? t('From') : t('Total') || 'Total'}
                </Typography>
                {hourly && (
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                    {t('Price for 1 hour: agree the length with the company.')}
                  </Typography>
                )}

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
          // Checkout pages are "noindex": don't send Google there from every listing (one extra
          // crawl per listing). robots.txt still allows them, so Google can see the noindex.
          rel="nofollow"
          size="large"
          variant="contained"
          color="primary"
          onClick={(event) => {
            // No dates: stay here and ask for them. Before, checkout opened anyway with today ->
            // today, or with the dates of another listing left in sessionStorage.
            if (!startDate || !endDate || new Date(endDate) <= new Date(startDate)) {
              event.preventDefault();
              setNeedDates(true);
              return;
            }
            sessionStorage.setItem('startDate', startDate);
            sessionStorage.setItem('endDate', endDate);
            sessionStorage.setItem('guests', String(guests));
            trackEvent('begin_checkout', { category, listing_url: url, currency: 'MAD' });
          }}
          sx={{
            height: 60,
            borderRadius: 2,
            fontSize: '1rem',
            fontWeight: 700,
            textTransform: 'none',

          }}
        >
          {t(action)}
        </Button>

        {/* Reassurance under the button: customers can cancel online until 24h before pickup,
            and nothing is paid on RENTS.ma */}
        <Stack spacing={0.75} sx={{ mt: -2.5 }}>
          <Typography variant="caption" sx={{ color: 'success.dark', fontWeight: 600, textAlign: 'center' }}>
            ✓ {t(startsOnSite(category) ? 'Free cancellation up to 24 hours before the start' : 'Free cancellation up to 24 hours before pickup')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
            {t(startsOnSite(category) ? 'Nothing to pay now: you pay the company on site' : 'Nothing to pay now: you pay the company at pickup')}
          </Typography>
        </Stack>
      </Stack>
    </Card>
  );
}

ListingForm.propTypes = {
  tour: PropTypes.shape({
    attributes: PropTypes.shape({
      // false when the seller paused the listing
      bookable: PropTypes.bool,
      price: PropTypes.number.isRequired,
      weekly_price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      monthly_price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      currency: PropTypes.string,
      phone: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      city: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      specifications: PropTypes.object,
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
