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
  canceled: 'error', // the status saved by the dashboard
  rejected: 'error',
  upcoming: 'info',
  ending_today: 'warning',
  overdue: 'error',
  pending: 'warning',
};

// wa.me needs the number in international form without "+" or spaces (06... -> 2126...)
const waNumber = (phone) => {
  const d = String(phone || '').replace(/\D/g, '');
  if (d.startsWith('00')) return d.slice(2);
  if (/^0\d{9}$/.test(d)) return `212${d.slice(1)}`;
  return d;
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

  // The rental shop: name, a phone to call or WhatsApp, and where to pick up (the customer opens
  // this page from the pickup reminder; it showed only the owner's name and a plain number)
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
            <Box component="a" href={`tel:${seller.phone.replace(/\s/g, '')}`} sx={{ color: 'inherit' }}>
              {seller.phone}
            </Box>
          </Stack>
        )}

        {seller?.address && (
          <Stack direction="row" alignItems="flex-start">
            <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
              Pickup
            </Box>
            <Box
              component="a"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(seller.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ color: 'inherit' }}
            >
              {seller.address}
            </Box>
          </Stack>
        )}

        {seller?.phone && (
          <Stack direction="row" spacing={1} sx={{ pt: 0.5 }}>
            <Box
              component="a"
              href={`https://wa.me/${waNumber(seller.phone)}`}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1.5, py: 0.75, borderRadius: 1, bgcolor: '#25D366', color: '#fff', fontWeight: 600, fontSize: 13, textDecoration: 'none' }}
            >
              <Iconify icon="logos:whatsapp-icon" width={16} /> WhatsApp
            </Box>
            <Box
              component="a"
              href={`tel:${seller.phone.replace(/\s/g, '')}`}
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1.5, py: 0.75, borderRadius: 1, border: '1px solid', borderColor: 'divider', color: 'text.primary', fontWeight: 600, fontSize: 13, textDecoration: 'none' }}
            >
              <Iconify icon="solar:phone-bold" width={16} /> Call
            </Box>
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
    address: PropTypes.string,
  }),
  paymentMethod: PropTypes.string,
  status: PropTypes.string,
};
