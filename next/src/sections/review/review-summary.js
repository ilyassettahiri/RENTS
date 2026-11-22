'use client';

import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import ReviewProgress from 'src/sections/review/review-progress';

export default function ReviewSummary({ reviewNumber, reviews }) {
  const { t } = useTranslation();

  // Calculate average rating
  const ratingNumber = reviews.length
    ? reviews.reduce((sum, review) => sum + parseFloat(review.rating || 0), 0) / reviews.length
    : 0;

  // Distribution breakdown (5 down to 1)
  const reviewDistribution = [5, 4, 3, 2, 1].map((star) => ({
    value: `${star}star`,
    number: reviews.filter((review) => Math.round(review.rating) === star).length,
  }));

  return (
    <Card
      sx={{
        p: 3,
        borderRadius: 3,
        bgcolor: 'background.paper',
        border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
        boxShadow: (theme) => `0 4px 16px ${alpha(theme.palette.common.black, 0.04)}`,
      }}
    >
      <Stack spacing={3}>
        {/* Header Hero Score */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={2.5}
          sx={{
            p: 2,
            borderRadius: 2,
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
            border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.08)}`,
          }}
        >
          {/* A score, not a heading (it was an h2 "0.0"). No reviews yet: "New", like the listing
              cards, instead of a 0.0 that read as a bad rating. */}
          <Typography
            variant={reviewNumber > 0 ? 'h2' : 'h4'}
            component="p"
            sx={{ fontWeight: 800, lineHeight: 1, color: 'text.primary' }}
          >
            {reviewNumber > 0 ? ratingNumber.toFixed(1) : t('New')}
          </Typography>

          <Stack spacing={0.5}>
            <Stack direction="row" spacing={0.25}>
              {Array.from({ length: 5 }).map((_, index) => {
                const starColor = ratingNumber > index ? '#FFAB00' : '#E0E0E0';
                return <StarFilledIcon key={index} width={18} height={18} color={starColor} />;
              })}
            </Stack>

            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {reviewNumber > 0
                ? `${reviewNumber} ${t('verified reviews') || 'verified reviews'}`
                : t('No reviews yet')}
            </Typography>
          </Stack>
        </Stack>

        {/* Progress Breakdown (left out with no reviews: a column of zeros under "No reviews yet") */}
        {reviewNumber > 0 && (
        <Box>
          <Typography
            variant="caption"
            sx={{
              mb: 1.5,
              display: 'block',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: 0.6,
              color: 'text.secondary',
              fontSize: '0.7rem',
            }}
          >
            {t('Rating Breakdown') || 'Rating Breakdown'}
          </Typography>

          <ReviewProgress reviewDistribution={reviewDistribution} />
        </Box>
        )}
      </Stack>
    </Card>
  );
}

ReviewSummary.propTypes = {
  reviews: PropTypes.array.isRequired,
  reviewNumber: PropTypes.number.isRequired,
};
