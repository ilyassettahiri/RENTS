import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Radio from '@mui/material/Radio';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import FormControlLabel, { formControlLabelClasses } from '@mui/material/FormControlLabel';
import { fShortenNumber } from 'src/utils/format-number';

// ----------------------------------------------------------------------

export default function ReviewProgressItem({ rating, totals, index }) {
  // Calculate the progress percentage safely:
  const progressValue = totals > 0 ? (rating.number / totals) * 100 : 0;
  // Accessible label for the progress bar:
  const progressAriaLabel = `Rating progress for ${5 - index} star rating: ${rating.number} reviews`;

  return (
    <FormControlLabel
      value={rating.value}
      control={
        <Radio
          sx={{ display: 'none' }}
          inputProps={{ 'aria-label': `Rating ${5 - index}` }}
        />
      }
      label={
        <Stack alignItems="center" direction="row">
          <Stack direction="row" alignItems="center">
            <Box
              sx={{
                width: 12,
                typography: 'subtitle1',
                textAlign: 'center',
                mr: 0.5,
              }}
            >
              {5 - index}
            </Box>
          </Stack>

          <LinearProgress
            color="inherit"
            variant="determinate"
            value={progressValue}
            // Provide valid ARIA attributes:
            aria-label={progressAriaLabel}
            aria-valuenow={progressValue}
            aria-valuemin={0}
            aria-valuemax={100}
            sx={{
              mx: 2,
              width: 1,
              height: 6,
              '&:before': {
                opacity: 1,
                bgcolor: (theme) => alpha(theme.palette.grey[500], 0.12),
              },
            }}
          />

          <Typography
            variant="body2"
            sx={{
              minWidth: 40,
              color: 'text.disabled',
            }}
          >
            {fShortenNumber(rating.number)}
          </Typography>
        </Stack>
      }
      sx={{
        mx: 0,
        '&:hover': { opacity: 0.48 },
        [`& .${formControlLabelClasses.label}`]: {
          width: 1,
        },
      }}
    />
  );
}

ReviewProgressItem.propTypes = {
  index: PropTypes.number,
  rating: PropTypes.shape({
    number: PropTypes.number,
    value: PropTypes.string,
  }),
  totals: PropTypes.number,
};
