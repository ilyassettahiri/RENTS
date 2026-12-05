'use client';

import { useContext } from 'react';
import PropTypes from 'prop-types';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';

import { useRouter } from 'src/routes/hooks';
import { useTranslate } from 'src/locales/use-locales';
import { AuthContext } from 'src/context/AuthContextProvider';
import { fDate } from 'src/utils/format-time';
import ProductPriceSample from 'src/sections/store/common/product-price-sample';
import Iconify from 'src/components/iconify';

import { waNumber } from 'src/utils/whatsapp';
import { isPerBooking, startsOnSite } from 'src/utils/price-display';

import ThankYouInfo from './thank-you-info';


export default function ThankYouSummary({ reservation }) {
  const router = useRouter();
  const { attributes } = reservation;
  const { isAuthenticated } = useContext(AuthContext);
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';
  // Transfers, rides and trips: one date (stored as date -> next day), no drop-off
  const oneDate = isPerBooking(attributes?.listing?.per);
  // Activities, tours, excursions, services: a start and an end, nothing picked up or returned
  const onSiteDates = startsOnSite(attributes?.listing?.category || attributes?.category);

  const totalAmount = Number(attributes.total) || 0;
  const paidAmount = Number(attributes.total_paid) || 0;
  const balanceDue = totalAmount - paidAmount;

  return (
    <Card sx={{ p: { xs: 2.5, md: 3.5 }, borderRadius: 3, boxShadow: (theme) => theme.customShadows?.card || 3 }}>
      <Stack spacing={3.5}>

        {/* Listing Main Info */}
        <ThankYouInfo reservation={reservation} />

        {/* 🗓️ Visual Rental Timeline */}
        <Box>
          <Typography variant="overline" color="text.disabled" sx={{ letterSpacing: 1.2, mb: 1.5, display: 'block' }}>
            {t('Rental Schedule')}
          </Typography>

          <Paper
            variant="outlined"
            sx={{
              p: 2.5,
              borderRadius: 2,
              bgcolor: (theme) => (theme.palette.mode === 'light' ? 'grey.50' : 'grey.900'),
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              alignItems="center"
              justifyContent="space-between"
              spacing={2}
            >
              {/* Pick-up */}
              <Stack direction="row" alignItems="center" spacing={2} sx={{ width: '100%' }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    bgcolor: 'info.lighter',
                    color: 'info.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Iconify icon="solar:calendar-mark-bold-duotone" width={24} />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {oneDate ? t('Date') : t(onSiteDates ? 'StartDate' : 'Pick-up Date')}
                  </Typography>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {fDate(attributes.reservationstart, undefined, lang)}
                  </Typography>
                </Box>
              </Stack>

              <Iconify
                icon="solar:alt-arrow-right-bold-duotone"
                width={28}
                sx={{
                  color: 'text.disabled',
                  display: { xs: 'none', sm: 'block' },
                }}
              />

              {/* Drop-off (none for one-date bookings: transfers, rides, trips) */}
              {!oneDate && (
              <Stack direction="row" alignItems="center" spacing={2} sx={{ width: '100%' }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    bgcolor: 'info.lighter',
                    color: 'info.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Iconify icon="solar:calendar-mark-bold-duotone" width={24} />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t(onSiteDates ? 'EndDate' : 'Drop-off Date')}
                  </Typography>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {fDate(attributes.reservationsend, undefined, lang)}
                  </Typography>
                </Box>
              </Stack>
              )}
            </Stack>
            {/* Number of people (always on site; rentals are booked as 1, so only when more) */}
            {Number(attributes.persons) > (onSiteDates ? 0 : 1) && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, textAlign: 'center' }}>
                {t('personCount', { count: Number(attributes.persons) })}
              </Typography>
            )}
          </Paper>
        </Box>

        {/* 👤 Customer & Delivery Logistics */}
        <Box>
          <Typography variant="overline" color="text.disabled" sx={{ letterSpacing: 1.2, mb: 1.5, display: 'block' }}>
            {t('Customer & Delivery Logistics')}
          </Typography>

          <Box
            display="grid"
            gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }}
            gap={2}
          >
            <InfoTile icon="solar:user-bold-duotone" label={t('Customer Name')} value={attributes.name} />
            <InfoTile icon="solar:phone-calling-bold-duotone" label={t('Phone Number')} value={attributes.phone} />
            {attributes.city && (
              <InfoTile icon="solar:city-bold-duotone" label={t('Target City')} value={attributes.city} />
            )}
            <InfoTile icon="solar:home-smile-bold-duotone" label={t('Accommodation / Address')} value={attributes.address} />
          </Box>
        </Box>

        {/* 🏪 The rental shop: what happens next, and how to reach them (nothing told the guest who
            to contact after booking) */}
        {attributes.seller?.phone && (
          <Paper
            variant="outlined"
            className="print-keep"
            sx={{ p: 2.5, borderRadius: 2, borderColor: (theme) => theme.palette.success.light }}
          >
            <Typography variant="subtitle1" sx={{ mb: 0.5 }}>
              {t('What happens next')}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              {t(startsOnSite(attributes?.listing?.category || attributes?.category)
                ? '{{name}} will contact you to confirm the time and meeting point. You can also message them now.'
                : '{{name}} will contact you to confirm the delivery or pickup. You can also message them now.', {
                name: attributes.seller.name || t(onSiteDates ? 'The provider' : 'The rental company'),
                // React escapes text itself; i18next's escaping showed "Surf &amp; Ride"
                interpolation: { escapeValue: false },
              })}
            </Typography>
            {attributes.seller.address && (
              <Typography variant="body2" sx={{ mb: 2 }}>
                <Iconify icon="solar:map-point-bold-duotone" width={18} sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                {attributes.seller.address}
              </Typography>
            )}
            {/* On a printed voucher the buttons are hidden: the number itself instead */}
            {attributes.seller.phone && (
              <Typography className="print-only" variant="body2" sx={{ display: 'none', mb: 1 }}>
                <Iconify icon="solar:phone-bold" width={18} sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                {attributes.seller.phone}
              </Typography>
            )}
            <Stack direction="row" spacing={1.5} className="no-print">
              <Button
                variant="contained"
                href={`https://wa.me/${waNumber(attributes.seller.phone)}?text=${encodeURIComponent(
                  // escapeValue false: titles with "&" were sent to the seller as "&amp;"
                  t('Hello, I just booked "{{title}}" on RENTS.ma (booking #{{id}}).', { title: attributes.title, id: reservation.id, interpolation: { escapeValue: false } })
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<Iconify icon="logos:whatsapp-icon" />}
                sx={{ bgcolor: '#25D366', '&:hover': { bgcolor: '#20BA5A' } }}
              >
                WhatsApp
              </Button>
              <Button
                variant="outlined"
                href={`tel:${String(attributes.seller.phone).replace(/\s/g, '')}`}
                startIcon={<Iconify icon="solar:phone-bold" />}
              >
                {t('Call')}
              </Button>
            </Stack>
          </Paper>
        )}

        <Divider sx={{ borderStyle: 'dashed' }} />

        {/* 💳 Financial Statement */}
        <Box>
          <Typography variant="overline" color="text.disabled" sx={{ letterSpacing: 1.2, mb: 1.5, display: 'block' }}>
            {t('Payment Summary')}
          </Typography>

          <Stack spacing={1.5}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary">
                {t('Payment Method')}
              </Typography>
              <Chip
                label={attributes.payment_method === 'creditcard' ? t('Paid Online') : t('Pay the company')}

                variant="soft"
                size="small"
                sx={{ fontWeight: 'bold' }}
              />
            </Stack>

            {/* only when something was paid (it showed "Deposit Paid $0" for pay-on-delivery) */}
            {paidAmount > 0 && (
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" color="text.secondary">
                  {t('Deposit Paid')}
                </Typography>
                <Typography variant="subtitle2" color="text.secondary" fontWeight="bold">
                  <ProductPriceSample price={paidAmount} />
                </Typography>
              </Stack>
            )}

            {balanceDue > 0 && (
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" color="text.secondary">
                  {t(onSiteDates ? 'Balance due on site' : 'Balance Due at Pick-up')}
                </Typography>
                {/* Amount on one line ("(≈" and "18 €)" were split on phones) */}
                <Typography variant="subtitle2" color="text.secondary" fontWeight="bold" sx={{ whiteSpace: 'nowrap', flexShrink: 0, pl: 1 }}>
                  <ProductPriceSample price={balanceDue} />
                </Typography>
              </Stack>
            )}

            <Divider />

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle1" fontWeight="bold">
                {t('Total Amount')}
              </Typography>

              <Typography variant="title1" fontWeight="bold" color="text.secondary" sx={{ fontSize: '1.25rem' }}>
                <ProductPriceSample price={totalAmount} />
              </Typography>
            </Stack>
          </Stack>
        </Box>

        {/* Unauthenticated Banner */}
        {!isAuthenticated && (
          <Alert
            className="no-print"
            severity="info"
            icon={<Iconify icon="solar:user-bold-duotone" width={28} />}
            action={
              // The booking already created an account under this email: sign in (back to this
              // booking) or set a password. "Register" failed with "email already taken", the
              // links were always /en and used a returnTo parameter the login page ignores.
              <Stack direction="row" spacing={1} alignItems="center">
                <Button
                  color="inherit"
                  size="small"
                  sx={{ whiteSpace: 'nowrap' }}
                  onClick={() =>
                    router.push(
                      `/${lang}/auth/login?redirect=${encodeURIComponent(`/${lang}/dashboard/reservation-detail/${reservation.id}`)}`
                    )
                  }
                >
                  {t('Sign In')}
                </Button>
                <Button
                  color="primary"
                  variant="contained"
                  size="small"
                  // nowrap: the label overflowed its button in two lines
                  sx={{ whiteSpace: 'nowrap' }}
                  onClick={() => router.push(`/${lang}/auth/forgot-password`)}
                >
                  {t('Set your password')}
                </Button>
              </Stack>
            }
            // Narrow screens: the buttons go under the text instead of squeezing it
            sx={{ borderRadius: 2, py: 1, flexWrap: 'wrap', '& .MuiAlert-action': { alignItems: 'center', ml: 'auto', pl: 1 } }}
          >
            <Typography variant="subtitle2" fontWeight="bold">
              {t('Track your reservation')}
            </Typography>
            <Typography variant="caption" sx={{ display: 'block' }}>
              {t('Your account uses the email of this booking.')}
            </Typography>
          </Alert>
        )}

      </Stack>
    </Card>
  );
}

ThankYouSummary.propTypes = {
  reservation: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    attributes: PropTypes.shape({
      persons: PropTypes.number,
      name: PropTypes.string.isRequired,
      phone: PropTypes.string.isRequired,
      city: PropTypes.string,
      address: PropTypes.string,
      title: PropTypes.string,
      seller: PropTypes.shape({
        name: PropTypes.string,
        phone: PropTypes.string,
        address: PropTypes.string,
      }),
      payment_method: PropTypes.string.isRequired,
      reservationstart: PropTypes.string.isRequired,
      reservationsend: PropTypes.string.isRequired,
      listing: PropTypes.shape({ per: PropTypes.string, category: PropTypes.string }),
      category: PropTypes.string,
      total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      total_paid: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    }).isRequired,
  }).isRequired,
};

// ----------------------------------------------------------------------

function InfoTile({ icon, label, value }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        bgcolor: (theme) => (theme.palette.mode === 'light' ? 'grey.100' : 'grey.800'),
      }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 1,
          bgcolor: 'background.paper',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'text.secondary',
          flexShrink: 0,
        }}
      >
        <Iconify icon={icon} width={20} />
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" noWrap display="block">
          {label}
        </Typography>
        <Typography variant="subtitle2" fontWeight="bold" noWrap>
          {value || 'N/A'}
        </Typography>
      </Box>
    </Stack>
  );
}

InfoTile.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
};
