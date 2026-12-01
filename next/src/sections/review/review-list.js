'use client';

import PropTypes from 'prop-types';
import { useContext, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Pagination, { paginationClasses } from '@mui/material/Pagination';
import { alpha } from '@mui/material/styles';
import Iconify from 'src/components/iconify';
import { useTranslate } from 'src/locales/use-locales';

import { AuthContext } from 'src/context/AuthContextProvider';

import ReviewItem from './review-item';

// ----------------------------------------------------------------------

export default function ReviewList({ reviews, category, url, sellerId }) {
  // Only the company that owns the listing can reply: travellers saw "Reply", signed in, wrote a
  // reply and were then refused ("Only the provider can reply").
  const { userId } = useContext(AuthContext);
  const canReply = Boolean(userId && sellerId && String(userId) === String(sellerId));
  const { t } = useTranslate();

  const [currentPage, setCurrentPage] = useState(1);
  const [reviewList, setReviewList] = useState(reviews);
  const reviewsPerPage = 5;

  const totalPages = Math.ceil(reviewList.length / reviewsPerPage);
  const indexOfLastReview = currentPage * reviewsPerPage;
  const indexOfFirstReview = indexOfLastReview - reviewsPerPage;
  const currentReviews = reviewList.slice(indexOfFirstReview, indexOfLastReview);

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  const handleLikeUpdate = (reviewId, newHelpfulCount) => {
    setReviewList((prevReviews) =>
      prevReviews.map((review) =>
        String(review.id) === String(reviewId)
          ? { ...review, helpful: newHelpfulCount }
          : review
      )
    );
  };

  const handleNewReply = (reviewId, reply) => {
    setReviewList((prevReviews) =>
      prevReviews.map((review) =>
        String(review.id) === String(reviewId)
          ? { ...review, replies: [...(review.replies || []), reply] }
          : review
      )
    );
  };

  if (reviewList.length === 0) {
    return (
      <Box
        sx={{
          py: 6,
          px: 3,
          textAlign: 'center',
          borderRadius: 3,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
          border: (theme) => `1px dashed ${alpha(theme.palette.grey[500], 0.2)}`,
        }}
      >
        <Iconify icon="solar:star-bold-duotone" width={40} sx={{ color: 'warning.main', mb: 1 }} />
        <Typography variant="h6" component="p" sx={{ fontWeight: 700 }}>
          {t('reviewsEmptyTitle')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, lineHeight: 1.6 }}>
          {t('reviewsEmptyText')}
        </Typography>
      </Box>
    );
  }

  return (
    <Stack spacing={2.5} sx={{ mt: 2 }}>
      {currentReviews.map((review) => (
        <ReviewItem
          key={review.id}
          id={review.id}
          name={review.name}
          createdAt={new Date(review.created_at)}
          message={review.message}
          profile_image={review.profile_image}
          rating={review.rating}
          helpful={review.helpful || 0}
          replies={review.replies || []}
          category={category}
          url={url}
          onLike={handleLikeUpdate}
          onNewReply={handleNewReply}
          canReply={canReply}
        />
      ))}

      {totalPages > 1 && (
        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={handlePageChange}
          color="primary"
          sx={{
            pt: 3,
            pb: 6,
            [`& .${paginationClasses.ul}`]: {
              justifyContent: 'center',
            },
            '& .MuiPaginationItem-root': {
              borderRadius: 2,
              fontWeight: 600,
            },
          }}
        />
      )}
    </Stack>
  );
}

ReviewList.propTypes = {
  sellerId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  reviews: PropTypes.array.isRequired,
  category: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
};
