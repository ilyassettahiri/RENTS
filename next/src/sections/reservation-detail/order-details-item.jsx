'use client';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import CardHeader from '@mui/material/CardHeader';
import ListItemText from '@mui/material/ListItemText';

import { fCurrency } from 'src/utils/format-number';
import { fDate } from 'src/utils/format-time';
import Scrollbar from 'src/components/scrollbar';

export function OrderDetailsItems({
  listing,
  total,
  totalPaid,
  reservationStart,
  reservationEnd,
}) {
  const imageSrc = listing?.picture
    ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL || ''}${listing.picture}`
    : null;

  const renderTotal = (
    <Stack spacing={2} alignItems="flex-end" sx={{ p: 3, textAlign: 'right', typography: 'body2' }}>
      <Stack direction="row">
        <Box sx={{ color: 'text.secondary' }}>Rate per {listing?.per || 'day'}</Box>
        <Box sx={{ width: 160, typography: 'subtitle2' }}>
          {fCurrency(listing?.price)} {listing?.currency || 'MAD'}
        </Box>
      </Stack>

      <Stack direction="row">
        <Box sx={{ color: 'text.secondary' }}>Total Estimated</Box>
        <Box sx={{ width: 160, typography: 'subtitle2' }}>
          {fCurrency(total)} {listing?.currency || 'MAD'}
        </Box>
      </Stack>

      <Stack direction="row" sx={{ typography: 'subtitle1' }}>
        <Box sx={{ color: 'text.primary', fontWeight: 'bold' }}>Total Paid</Box>
        <Box sx={{ width: 160, color: 'success.main', fontWeight: 'bold' }}>
          {fCurrency(totalPaid ?? total)} {listing?.currency || 'MAD'}
        </Box>
      </Stack>
    </Stack>
  );

  return (
    <Card>
      <CardHeader title="Reservation Details" />

      <Scrollbar>
        {listing && (
          <Stack
            direction="row"
            alignItems="center"
            sx={{
              p: 3,
              minWidth: 640,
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
              primary={listing.title}
              secondary={`${listing.category ? `${listing.category} • ` : ''}${listing.city || ''}`}
              primaryTypographyProps={{ typography: 'subtitle2' }}
              secondaryTypographyProps={{
                component: 'span',
                color: 'text.disabled',
                mt: 0.5,
              }}
            />

            <Box sx={{ typography: 'body2', color: 'text.secondary', px: 2 }}>
              {reservationStart && reservationEnd ? (
                <>
                  {fDate(reservationStart)} ➔ {fDate(reservationEnd)}
                </>
              ) : (
                '-'
              )}
            </Box>

            <Box sx={{ width: 130, textAlign: 'right', typography: 'subtitle2' }}>
              {fCurrency(listing.price)} {listing.currency || 'MAD'} / {listing.per || 'day'}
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
  reservationEnd: PropTypes.string,
};
