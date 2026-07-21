'use client';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import Iconify from 'src/components/iconify';

const STATUS_COLOR_MAP = {
  active: 'info',
  completed: 'success',
  paid: 'success',
  archived: 'default',
  cancelled: 'error',
  pending: 'warning',
};

export function OrderDetailsInfo({ customer, seller, paymentMethod, status }) {
  const statusKey = (status || 'pending').toLowerCase();
  const chipColor = STATUS_COLOR_MAP[statusKey] || 'default';

  const renderCustomer = (
    <>
      <CardHeader title="Customer Details" />
      <Stack spacing={1.5} sx={{ p: 3, typography: 'body2' }}>
        <Stack direction="row" alignItems="center">
          <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
            Full Name
          </Box>
          <Typography variant="subtitle2">
            {customer?.first_name} {customer?.last_name}
          </Typography>
        </Stack>

        <Stack direction="row" alignItems="center">
          <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
            Email
          </Box>
          {customer?.email || '-'}
        </Stack>

        <Stack direction="row" alignItems="center">
          <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
            Phone
          </Box>
          {customer?.phone || '-'}
        </Stack>

        {customer?.city && (
          <Stack direction="row" alignItems="center">
            <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
              City
            </Box>
            {customer.city}
          </Stack>
        )}
      </Stack>
    </>
  );

  const renderSeller = (
    <>
      <CardHeader title="Rental Provider" />
      <Stack spacing={1.5} sx={{ p: 3, typography: 'body2' }}>
        <Stack direction="row" alignItems="center">
          <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
            Host / Agency
          </Box>
          <Typography variant="subtitle2">{seller?.name || 'Partner Host'}</Typography>
        </Stack>

        {seller?.phone && (
          <Stack direction="row" alignItems="center">
            <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
              Contact
            </Box>
            {seller.phone}
          </Stack>
        )}
      </Stack>
    </>
  );

  const renderPayment = (
    <>
      <CardHeader
        title="Payment & Status"
        action={
          <Chip
            label={status || 'pending'}
            color={chipColor}
            size="small"
            variant="soft"
            sx={{ textTransform: 'capitalize', fontWeight: 'bold' }}
          />
        }
      />
      <Stack spacing={1.5} sx={{ p: 3, typography: 'body2' }}>
        <Stack direction="row" alignItems="center">
          <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
            Method
          </Box>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Iconify icon="carbon:credit-card" width={20} />
            <Box sx={{ textTransform: 'capitalize' }}>{paymentMethod || 'Direct Payment'}</Box>
          </Stack>
        </Stack>
      </Stack>
    </>
  );

  return (
    <Card>
      {renderPayment}

      <Divider sx={{ borderStyle: 'dashed' }} />

      {renderCustomer}

      <Divider sx={{ borderStyle: 'dashed' }} />

      {renderSeller}
    </Card>
  );
}

OrderDetailsInfo.propTypes = {
  customer: PropTypes.shape({
    first_name: PropTypes.string,
    last_name: PropTypes.string,
    email: PropTypes.string,
    phone: PropTypes.string,
    city: PropTypes.string,
  }),
  seller: PropTypes.shape({
    name: PropTypes.string,
    phone: PropTypes.string,
  }),
  paymentMethod: PropTypes.string,
  status: PropTypes.string,
};
