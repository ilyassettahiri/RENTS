'use client';

import { useEffect, useMemo, useContext } from 'react';
import PropTypes from 'prop-types';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';

import { useRouter } from 'src/routes/hooks'; // 👈 Added router hook import
import { useTranslate } from 'src/locales/use-locales';
import { AuthContext } from 'src/context/AuthContextProvider';

import { fDate } from 'src/utils/format-time';
import ProductPriceSample from 'src/sections/store/common/product-price-sample';
import Iconify from 'src/components/iconify';
import ThankYouInfo from './thank-you-info';

export default function ThankYouSummary({ reservation }) {
  const router = useRouter(); // 👈 Initialized router
  const { attributes } = reservation;
  const { isAuthenticated } = useContext(AuthContext);
  const { t } = useTranslate();

  return (
    <Card variant="outlined" sx={{ p: 4, borderRadius: 2 }}>
      <Stack spacing={3}>

        {/* Pass the complete nested entity context down */}
        <ThankYouInfo reservation={reservation} />

        <Divider sx={{ borderStyle: 'dashed' }} />

        {/* 🗓️ Core Timeline Details */}
        <Typography variant="subtitle2" color="primary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
          Rental Timeline
        </Typography>

        <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
          <LineItem icon="carbon:calendar" label="Pick-up Date" value={fDate(attributes.reservationstart)} />
          <LineItem icon="carbon:calendar" label="Drop-off Date" value={fDate(attributes.reservationsend)} />
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        {/* 👤 Tourist & Logistics Metadata */}
        <Typography variant="subtitle2" color="primary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
          Customer & Delivery Logistics
        </Typography>

        <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
          <LineItem icon="carbon:user" label="Full Name" value={attributes.name} />
          <LineItem icon="carbon:phone" label="Phone Contact" value={attributes.phone} />
          <LineItem icon="carbon:location" label="Target City" value={attributes.city} />
          <LineItem icon="carbon:home" label="Stay/Accommodation" value={attributes.address} />
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        {/* 💰 Financial Parameters Mapping (Direct Server Sync) */}
        <Typography variant="subtitle2" color="primary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
          Financial Statement
        </Typography>

        <Stack spacing={3}>
          <LineItem
            icon="carbon:purchase"
            label="Payment Method"
            value={
              <Chip
                label={attributes.payment_method === 'creditcard' ? 'Paid Online' : 'Pay On Delivery'}
                color={attributes.payment_method === 'creditcard' ? 'success' : 'warning'}
                variant="soft"
                size="small"
              />
            }
          />
          <LineItem icon="carbon:receipt" label="Total Invoice Amount" value={attributes.total} isPrice />
          <LineItem icon="carbon:wallet" label="Amount Deposited Already" value={attributes.total_paid} isPrice />
        </Stack>

      </Stack>

        {!isAuthenticated && (
          <Alert
            severity="info"
            icon={<Iconify icon="carbon:user-avatar-filled-alt" width={28} />}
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
            sx={{ my: 5, borderRadius: 2, py: 1.5 }}
          >
            <Typography variant="subtitle2" fontWeight="bold">
              {t('track your reservation status')}
            </Typography>

          </Alert>
        )}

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

function LineItem({ icon, label, value, isPrice }) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ typography: 'body2' }}>
      <Stack direction="row" alignItems="center" sx={{ color: 'text.secondary' }}>
        <Iconify icon={icon} width={20} sx={{ mr: 1, color: 'text.disabled' }} />
        {label}
      </Stack>
      <Box sx={{ fontWeight: 'medium', color: 'text.primary' }}>
        {isPrice ? <ProductPriceSample price={Number(value)} /> : value}
      </Box>
    </Stack>
  );
}

LineItem.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.any.isRequired,
  isPrice: PropTypes.bool,
};
