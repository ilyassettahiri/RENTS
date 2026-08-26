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

import ThankYouInfo from './thank-you-info';

export default function ThankYouSummary({ reservation }) {
  const router = useRouter();
  const { attributes } = reservation;
  const { isAuthenticated } = useContext(AuthContext);
  const { t } = useTranslate();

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
                    {t('Pick-up Date')}
                  </Typography>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {fDate(attributes.reservationstart)}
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

              {/* Drop-off */}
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
                    {t('Drop-off Date')}
                  </Typography>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {fDate(attributes.reservationsend)}
                  </Typography>
                </Box>
              </Stack>
            </Stack>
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
            <InfoTile icon="solar:city-bold-duotone" label={t('Target City')} value={attributes.city} />
            <InfoTile icon="solar:home-smile-bold-duotone" label={t('Accommodation / Address')} value={attributes.address} />
          </Box>
        </Box>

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
                label={attributes.payment_method === 'creditcard' ? t('Paid Online') : t('Pay On Delivery')}

                variant="soft"
                size="small"
                sx={{ fontWeight: 'bold' }}
              />
            </Stack>

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary">
                {t('Deposit Paid')}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary" fontWeight="bold">
                <ProductPriceSample price={paidAmount} />
              </Typography>
            </Stack>

            {balanceDue > 0 && (
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" color="text.secondary">
                  {t('Balance Due at Pick-up')}
                </Typography>
                <Typography variant="subtitle2" color="text.secondary" fontWeight="bold">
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
            severity="info"
            icon={<Iconify icon="solar:user-bold-duotone" width={28} />}
            action={
              <Stack direction="row" spacing={1}>
                <Button
                  color="inherit"
                  size="small"
                  onClick={() =>
                    router.push(
                      `/en/auth/login?returnTo=${encodeURIComponent('/dashboard/reservations')}`
                    )
                  }
                >
                  {t('Login')}
                </Button>
                <Button
                  color="primary"
                  variant="contained"
                  size="small"
                  onClick={() =>
                    router.push(
                      `/en/auth/register?returnTo=${encodeURIComponent('/dashboard/reservations')}`
                    )
                  }
                >
                  {t('Register')}
                </Button>
              </Stack>
            }
            sx={{ borderRadius: 2, py: 1 }}
          >
            <Typography variant="subtitle2" fontWeight="bold">
              {t('Track your reservation')}
            </Typography>
          </Alert>
        )}

      </Stack>
    </Card>
  );
}

ThankYouSummary.propTypes = {
  reservation: PropTypes.shape({
    attributes: PropTypes.shape({
      name: PropTypes.string.isRequired,
      phone: PropTypes.string.isRequired,
      city: PropTypes.string.isRequired,
      address: PropTypes.string.isRequired,
      payment_method: PropTypes.string.isRequired,
      reservationstart: PropTypes.string.isRequired,
      reservationsend: PropTypes.string.isRequired,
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
