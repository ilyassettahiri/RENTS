'use client';

import PropTypes from 'prop-types';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import { useTranslation } from 'react-i18next';
import Typography from '@mui/material/Typography';
import RadioGroup from '@mui/material/RadioGroup';
import ReviewProgress from 'src/sections/review/review-progress';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';

export default function ReviewSummary({ reviewNumber, reviews }) {
  const { t } = useTranslation();

  // Calculate the average rating (assumed to be on a 0-5 scale)
  const ratingNumber = reviews.length
    ? reviews.reduce((sum, review) => sum + parseFloat(review.rating), 0) / reviews.length
    : 0;

  // Calculate the number of reviews for each star level (from 5 to 1)
  const reviewDistribution = [5, 4, 3, 2, 1].map((star) => ({
    value: `${star}star`,
    number: reviews.filter((review) => Math.round(review.rating) === star).length,
  }));

  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
      <Stack spacing={3}>
        <Stack spacing={3} direction="row" alignItems="center">
          {/* Display the average rating number */}
          <Typography variant="bodyh5">{ratingNumber.toFixed(1)}</Typography>

          {/* Replace <Rating> with a row of 5 StarFilledIcon components */}
          <Stack direction="row" spacing={0.5}>
            {Array.from({ length: 5 }).map((_, index) => {
              // If the rating is greater than the star index, display the filled color.
              // For example, if ratingNumber is 3.6, then stars 0, 1, 2 get the filled color.
              // For a more advanced implementation, you could decide to render a half-filled star.
              const starColor = ratingNumber > index ? '#FFAB00' : '#ccc';
              return <StarFilledIcon key={index} width={20} color={starColor} />;
            })}
          </Stack>
        </Stack>

        <RadioGroup>
          <ReviewProgress reviewDistribution={reviewDistribution} />
        </RadioGroup>
      </Stack>
    </Paper>
  );
}

ReviewSummary.propTypes = {
  reviews: PropTypes.array.isRequired, // Expect an array of review objects
  reviewNumber: PropTypes.number.isRequired,
};
