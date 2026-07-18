import PropTypes from 'prop-types';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';

export default function ThankYouInfo({ reservation }) {
  if (!reservation?.attributes) return null;

  // Destructure attributes directly from the server schema state
  const { title, picture, category } = reservation.attributes;

  return (
    <Stack direction="row" alignItems="center" spacing={2.5}>
      <Avatar
        variant="rounded"
        alt={title || 'Rented Vehicle'}
        src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${picture}`}
        sx={{
          width: 90,
          height: 90,
          bgcolor: 'background.neutral',
          border: (theme) => `solid 1px ${theme.palette.divider}`
        }}
      />

      <Stack spacing={0.5}>
        <Box sx={{ typography: 'overline', color: 'primary.main', fontWeight: 'bold' }}>
          {category || 'Rental'}
        </Box>
        <Typography variant="h5" fontWeight="bold" sx={{ maxWidth: 380 }}>
          {title || 'Vehicle Rental'}
        </Typography>
      </Stack>
    </Stack>
  );
}

ThankYouInfo.propTypes = {
  reservation: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string,
      picture: PropTypes.string,
      category: PropTypes.string,
    }).isRequired,
  }).isRequired,
};
