'use client';

import PropTypes from 'prop-types';
import { useTranslate } from 'src/locales/use-locales';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';

export default function ThankYouInfo({ reservation }) {
  const { t } = useTranslate();
  if (!reservation?.attributes) return null;

  const { title, picture, category } = reservation.attributes;

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={{ xs: 2, sm: 2.5 }}>
        <Avatar
          variant="rounded"
          alt={title || 'Rented Item'}
          src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${picture}`}
          sx={{
            width: { xs: 80, sm: 100 },
            height: { xs: 80, sm: 100 },
            borderRadius: 2,
            flexShrink: 0, // 👈 Prevents avatar from squishing on mobile
          }}
        />

        <Stack spacing={0.5} sx={{ minWidth: 0, flexGrow: 1 }}>
          <Box>
            <Chip
              // Raw key ("MOTORCYCLES") on French pages: translate the category name
              label={t(category ? category.charAt(0).toUpperCase() + category.slice(1) : 'Rental')}
              size="small"
              variant="soft"

              sx={{
                fontWeight: 'bold',
                textTransform: 'uppercase',
                fontSize: '0.65rem',
                height: 22,
              }}
            />
          </Box>

          <Typography
            variant="subtitle1"
            fontWeight="bold"
            sx={{
              color: 'text.primary',
              fontSize: { xs: '0.95rem', sm: '1.125rem' },
              lineHeight: 1.3,
            }}
          >
            {title || 'Vehicle Rental'}
          </Typography>

          {/* The booking number was nowhere on the page or the printed voucher, though it is what
              the shop and support ask for. */}
          {reservation.id && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('Booking #{{id}}', { id: reservation.id })}
            </Typography>
          )}
        </Stack>
      </Stack>
    </Box>
  );
}

ThankYouInfo.propTypes = {
  reservation: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    attributes: PropTypes.shape({
      title: PropTypes.string,
      picture: PropTypes.string,
      category: PropTypes.string,
    }).isRequired,
  }).isRequired,
};
