'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import CardHeader from '@mui/material/CardHeader';
import ListItemText from '@mui/material/ListItemText';

import { fDate } from 'src/utils/format-time';
import { unitKey, formatMad, priceUnit, dailyRateFor, isPerBooking, startsOnSite } from 'src/utils/price-display';

import { useGuidePrice } from 'src/context/currency';
import { useTranslate } from 'src/locales/use-locales';

import Scrollbar from 'src/components/scrollbar';


const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export function OrderDetailsItems({
  listing,
  total,
  totalPaid,
  reservationStart,
  reservationEnd,
  persons = null,
}) {
  const { t, currentLang } = useTranslate();
  const formatGuide = useGuidePrice(); // visitor's currency (€ £ $)
  const lang = currentLang?.value;
  const currency = listing?.currency || 'MAD';
  // "$100 MAD" before: fCurrency without a currency used the page language's ($ or €).
  const money = (amount) => {
    const guide = formatGuide(amount, lang, currency);
    return `${formatMad(amount, lang, currency)}${guide ? ` (${guide})` : ''}`;
  };

  // Rate used for this booking's length: the weekly / monthly price per day from 7 / 30 days
  const days = reservationStart && reservationEnd
    ? Math.max(1, Math.ceil((new Date(reservationEnd) - new Date(reservationStart)) / 864e5))
    : 1;
  const rate = listing && !isPerBooking(listing.per) ? dailyRateFor(listing, days).rate : Number(listing?.price) || 0;
  const paid = Number(totalPaid) || 0;
  const left = Math.max(0, (Number(total) || 0) - paid);

  const imageSrc = listing?.picture
    ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL || ''}${listing.picture}`
    : null;

  const renderTotal = (
    <Stack spacing={2} alignItems="flex-end" sx={{ p: 3, textAlign: 'right', typography: 'body2' }}>
      <Stack direction="row">
        <Box sx={{ color: 'text.secondary' }}>{t('Rate')} / {priceUnit(t(unitKey(listing?.per, listing?.category)))}</Box>
        <Box sx={{ width: 190, typography: 'subtitle2' }}>{money(rate)}</Box>
      </Stack>

      <Stack direction="row">
        <Box sx={{ color: 'text.primary', fontWeight: 'bold' }}>{t('Total')}</Box>
        <Box sx={{ width: 190, fontWeight: 'bold' }}>{money(total)}</Box>
      </Stack>

      {/* Once the company records a payment: what was paid and what is left */}
      {paid > 0 && (
        <>
          <Stack direction="row">
            <Box sx={{ color: 'text.secondary' }}>{t('Already paid')}</Box>
            <Box sx={{ width: 190 }}>{money(paid)}</Box>
          </Stack>
          <Stack direction="row">
            <Box sx={{ color: 'text.secondary' }}>{t('Left to pay')}</Box>
            <Box sx={{ width: 190, typography: 'subtitle2' }}>{money(left)}</Box>
          </Stack>
        </>
      )}

      {/* "Total Paid" was misleading: nothing is paid online */}
      <Box sx={{ color: 'text.secondary', typography: 'caption' }}>
        {t(startsOnSite(listing?.category) ? 'Paid to the company on site, in MAD.' : 'Paid to the company at pickup, in MAD.')}
      </Box>
    </Stack>
  );

  return (
    <Card>
      <CardHeader title={t('Reservation Details')} />

      <Scrollbar>
        {listing && (
          <Stack
            direction="row"
            alignItems="center"
            // Dates and rate go under the title when there is no room: the row was 640px wide, so
            // the end date was off screen on phones, and the rate was cut ("100 M") on computers,
            // where this column is narrower than that.
            sx={{
              p: 3,
              flexWrap: 'wrap',
              columnGap: 2,
              rowGap: 1.5,
              borderBottom: (theme) => `dashed 2px ${theme.palette.background.neutral}`,
            }}
          >
            <Avatar
              variant="rounded"
              sx={{ width: 64, height: 64, mr: 2, bgcolor: 'background.neutral' }}
              src={imageSrc}
            >
              {listing.title?.charAt(0)}
            </Avatar>

            <ListItemText
              sx={{ flex: { xs: '1 1 calc(100% - 112px)', md: '1 1 160px' }, minWidth: 0 }}
              primary={listing.title}
              // Saved as keys ("motorcycles", "airport-taxis", "tamraght"): "Motos • Tamraght"
              secondary={[
                listing.category && t(cap(listing.category.replace(/-/g, ' '))),
                listing.city && cap(listing.city),
              ].filter(Boolean).join(' • ')}
              primaryTypographyProps={{ typography: 'subtitle2' }}
              secondaryTypographyProps={{
                component: 'span',
                color: 'text.disabled',
                mt: 0.5,
              }}
            />

            <Box sx={{ typography: 'body2', color: 'text.secondary', flex: '1 0 auto' }}>
              {reservationStart && reservationEnd ? (
                <>
                  {fDate(reservationStart, undefined, lang)} ➔ {fDate(reservationEnd, undefined, lang)}
                  {/* Number of people (always on site; rentals are booked as 1, so only when more) */}
                  {Number(persons) > (startsOnSite(listing?.category) ? 0 : 1) && (
                    <Box component="span" sx={{ display: 'block' }}>{t('personCount', { count: Number(persons) })}</Box>
                  )}
                </>
              ) : (
                '-'
              )}
            </Box>

            <Box sx={{ textAlign: 'right', typography: 'subtitle2', whiteSpace: 'nowrap' }}>
              {formatMad(rate, lang, currency)} / {priceUnit(t(unitKey(listing.per, listing.category)))}
            </Box>
          </Stack>
        )}
      </Scrollbar>

      {renderTotal}
    </Card>
  );
}

OrderDetailsItems.propTypes = {
  listing: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    title: PropTypes.string,
    category: PropTypes.string,
    city: PropTypes.string,
    picture: PropTypes.string,
    price: PropTypes.number,
    currency: PropTypes.string,
    per: PropTypes.string,
  }),
  total: PropTypes.number,
  totalPaid: PropTypes.number,
  reservationStart: PropTypes.string,
  persons: PropTypes.number,
  reservationEnd: PropTypes.string,
};
