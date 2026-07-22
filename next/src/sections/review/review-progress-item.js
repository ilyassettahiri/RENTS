import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha } from '@mui/material/styles';

import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import { fShortenNumber } from 'src/utils/format-number';

// ----------------------------------------------------------------------

export default function ReviewProgressItem({ rating, totals, index }) {
  const starNumber = 5 - index;
  const progressValue = totals > 0 ? (rating.number / totals) * 100 : 0;
  const progressAriaLabel = `Rating progress for ${starNumber} star rating: ${rating.number} reviews`;

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1}
      sx={{
        py: 0.5,
        px: 1,
        borderRadius: 1.5,
        transition: 'background-color 0.15s ease-in-out',
        '&:hover': {
          bgcolor: (theme) => alpha(theme.palette.grey[500], 0.06),
        },
      }}
    >
      {/* Star Count Label */}
      <Stack direction="row" alignItems="center" spacing={0.25} sx={{ minWidth: 28 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.825rem' }}>
          {starNumber}
        </Typography>
        <StarFilledIcon width={12} height={12} color="#FFAB00" />
      </Stack>

      {/* Progress Bar */}
      <LinearProgress
        variant="determinate"
        value={progressValue}
        aria-label={progressAriaLabel}
        aria-valuenow={progressValue}
        aria-valuemin={0}
        aria-valuemax={100}
        sx={{
          flexGrow: 1,
          height: 7,
          borderRadius: 4,
          bgcolor: (theme) => alpha(theme.palette.grey[500], 0.12),
          '& .MuiLinearProgress-bar': {
            borderRadius: 4,
            bgcolor: '#FFAB00',
          },
        }}
      />

      {/* Review Count */}
      <Typography
        variant="caption"
        sx={{
          minWidth: 28,
          textAlign: 'right',
          fontWeight: 600,
          color: rating.number > 0 ? 'text.primary' : 'text.disabled',
        }}
      >
        {fShortenNumber(rating.number)}
      </Typography>
    </Stack>
  );
}

ReviewProgressItem.propTypes = {
  index: PropTypes.number.isRequired,
  rating: PropTypes.shape({
    number: PropTypes.number,
    value: PropTypes.string,
  }).isRequired,
  totals: PropTypes.number.isRequired,
};
