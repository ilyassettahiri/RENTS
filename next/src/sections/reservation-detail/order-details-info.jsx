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
import { useTranslate } from 'src/locales/use-locales';
import { waNumber } from 'src/utils/whatsapp';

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

// Customer-facing labels for the stored values ("upcoming", "ondelivery"…), translated below.
const STATUS_LABELS = {
  pending: 'Pending',
  upcoming: 'Upcoming',
  starting_today: 'Starting today',
  active: 'In progress',
  ending_today: 'Ending today',
  overdue: 'Overdue',
  completed: 'Completed',
  paid: 'Completed',
  archived: 'Archived',
  cancelled: 'Cancelled',
  canceled: 'Cancelled',
  rejected: 'Declined',
};
const PAYMENT_LABELS = { ondelivery: 'Pay at pickup', cash: 'Pay at pickup', creditcard: 'Card' };
// Activities, tours, services: paid on site (it said "Paiement au loueur à la prise en charge")
const PAYMENT_LABELS_ON_SITE = { ...PAYMENT_LABELS, ondelivery: 'Pay on site', cash: 'Pay on site' };


// onSite: activities, tours and services, where the address is a meeting point, not a pickup
export function OrderDetailsInfo({ customer, seller, paymentMethod, status, listingTitle, reservationId, onSite = false }) {
  const statusKey = (status || 'pending').toLowerCase();
  const chipColor = STATUS_COLOR_MAP[statusKey] || 'default';
  // Labels were English only on French pages
  const { t } = useTranslate();

  const renderCustomer = (
    <>
      <CardHeader title={t('Customer Details')} />
      <Stack spacing={1.5} sx={{ p: 3, typography: 'body2' }}>
        <Stack direction="row" alignItems="center">
          <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
            {t('Full Name')}
          </Box>
          <Typography variant="subtitle2">
            {customer?.first_name} {customer?.last_name}
          </Typography>
        </Stack>

        <Stack direction="row" alignItems="center">
          <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
            {t('Email')}
          </Box>
          {customer?.email || '-'}
        </Stack>

        <Stack direction="row" alignItems="center">
          <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
            {t('Phone')}
          </Box>
          {customer?.phone || '-'}
        </Stack>

        {customer?.city && (
          <Stack direction="row" alignItems="center">
            <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
              {t('City')}
            </Box>
            {customer.city.charAt(0).toUpperCase() + customer.city.slice(1)}
          </Stack>
        )}
      </Stack>
    </>
  );

  // The rental shop: name, a phone to call or WhatsApp, and where to pick up (the customer opens
  // this page from the pickup reminder; it showed only the owner's name and a plain number)
  const renderSeller = (
    <>
      <CardHeader title={t(onSite ? 'companyCardTitleStart' : 'Rental Provider')} />
      <Stack spacing={1.5} sx={{ p: 3, typography: 'body2' }}>
        <Stack direction="row" alignItems="center">
          <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
            {t(onSite ? 'Provider' : 'Host / Agency')}
          </Box>
          <Typography variant="subtitle2">{seller?.name || t(onSite ? 'The provider' : 'Rental company')}</Typography>
        </Stack>

        {seller?.phone && (
          <Stack direction="row" alignItems="center">
            <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
              {t('Contact')}
            </Box>
            <Box component="a" href={`tel:${seller.phone.replace(/\s/g, '')}`} sx={{ color: 'inherit' }}>
              {seller.phone}
            </Box>
          </Stack>
        )}

        {seller?.address && (
          <Stack direction="row" alignItems="flex-start">
            <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
              {t(onSite ? 'Meeting point' : 'Pickup')}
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
              // Opened an empty chat: say which booking it is about, in the customer's language.
              href={`https://wa.me/${waNumber(seller.phone)}?text=${encodeURIComponent(
                t('Hello, I am contacting you about my booking "{{title}}" on RENTS.ma (booking #{{id}}).', {
                  title: listingTitle || '',
                  id: reservationId || '',
                  // titles with "&" were sent as "&amp;"
                  interpolation: { escapeValue: false },
                })
              )}`}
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
              <Iconify icon="solar:phone-bold" width={16} /> {t('Call')}
            </Box>
          </Stack>
        )}
      </Stack>
    </>
  );

  const renderPayment = (
    <>
      <CardHeader
        title={t('Payment & Status')}
        action={
          <Chip
            label={t(STATUS_LABELS[statusKey] || status || 'Pending')}
            color={chipColor}
            size="small"
            variant="soft"
            sx={{ fontWeight: 'bold' }}
          />
        }
      />
      <Stack spacing={1.5} sx={{ p: 3, typography: 'body2' }}>
        <Stack direction="row" alignItems="center">
          <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
            {t('Method')}
          </Box>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Iconify icon="solar:wallet-money-bold-duotone" width={20} />
            <Box>
              {t(
                (onSite ? PAYMENT_LABELS_ON_SITE : PAYMENT_LABELS)[String(paymentMethod || '').toLowerCase()] ||
                  paymentMethod ||
                  (onSite ? 'Pay on site' : 'Pay at pickup')
              )}
            </Box>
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
  onSite: PropTypes.bool,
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
  listingTitle: PropTypes.string,
  reservationId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  status: PropTypes.string,
};
