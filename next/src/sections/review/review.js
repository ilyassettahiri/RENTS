'use client';

import dynamic from 'next/dynamic';
import { useState, useCallback, useContext, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Alert from '@mui/material/Alert';
import CrudService from 'src/services/cruds-service';
import { useTranslate } from 'src/locales/use-locales';

import { useBoolean } from 'src/hooks/use-boolean';
import useAuthDialog from 'src/hooks/use-authdialog';
import { AuthContext } from 'src/context/AuthContextProvider';

import ReviewList from './review-list';
import ReviewToolbar from './review-toolbar';
import ReviewNewForm from './review-new-form';
import ReviewSummary from './review-summary';

// Loaded when it opens (it brought the sign-in form code into every page load).
const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });

export default function Review({ category, url, reviews, seller }) {
  const [sort, setSort] = useState('latest');
  const [reviewList] = useState(reviews);
  const formOpen = useBoolean();

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();
  const { isAuthenticated } = useContext(AuthContext);
  const sectionRef = useRef(null);
  const { t } = useTranslate();
  // Shown instead of the form to people who can't review yet (they used to write a whole review
  // and only then get refused).
  const [notEligible, setNotEligible] = useState(false);

  const openIfEligible = useCallback(async () => {
    try {
      const response = await CrudService.getReviewEligibility(category, url);
      if (response?.can_review === false) {
        setNotEligible(true);
        return;
      }
    } catch (err) {
      // Check unavailable: open the form, the server still validates on submit.
    }
    setNotEligible(false);
    formOpen.onTrue();
  }, [category, url, formOpen]);
  const autoOpened = useRef(false);

  // Link from the "How was your rental?" email: .../listing#write-review scrolls to the reviews
  // and, once the customer is signed in, opens the review form (once).
  useEffect(() => {
    if (typeof window === 'undefined' || window.location.hash !== '#write-review') return;
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (isAuthenticated && !autoOpened.current) {
      autoOpened.current = true;
      openIfEligible();
    }
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChangeSort = useCallback((event) => {
    setSort(event.target.value);
  }, []);

  const handleOpenReview = useCallback(() => {
    requireAuth(() => {
      openIfEligible();
    });
  }, [requireAuth, openIfEligible]);

  return (
    <Box component="section" id="reviews" ref={sectionRef} sx={{ mt: 15, scrollMarginTop: 96 }}>
      <Container maxWidth={false} disableGutters sx={{ overflow: 'hidden' }}>
        <Grid container spacing={{ xs: 3, md: 6 }}>
          {/* Summary only once there are reviews (it showed an empty "New · No reviews yet" box) */}
          {reviewList.length > 0 && (
            <Grid
              xs={12}
              md={5}
              lg={3.5}
              sx={{
                display: { xs: 'none', md: 'block' },
              }}
            >
              <ReviewSummary reviews={reviewList} reviewNumber={reviewList.length} />
            </Grid>
          )}

          <Grid xs={12} md={reviewList.length > 0 ? 7 : 12} lg={reviewList.length > 0 ? 8.5 : 12}>
            <ReviewToolbar
              sort={sort}
              totalReviews={reviewList.length}
              onChangeSort={handleChangeSort}
              onOpenReview={handleOpenReview}
              reviews={reviewList}
              reviewNumber={reviewList.length}
            />

            {notEligible && (
              <Alert severity="info" onClose={() => setNotEligible(false)} sx={{ mb: 3 }}>
                {t('Only verified customers who have completed a booking for this item can leave a review.')}
              </Alert>
            )}
            <ReviewList reviews={reviewList} category={category} url={url} sellerId={seller?.id} />
          </Grid>
        </Grid>
      </Container>

      <ReviewNewForm
        open={formOpen.value}
        onClose={formOpen.onFalse}
        category={category}
        url={url}
      />

      {loginDialogOpen && <LoginDialog open onClose={handleLoginDialogClose} />}
    </Box>
  );
}

Review.propTypes = {
  category: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
  reviews: PropTypes.array.isRequired,
  seller: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    name: PropTypes.string,
    profile_image: PropTypes.string,
    created_at: PropTypes.string,
    about: PropTypes.string,
    quotes: PropTypes.string,
    ratingNumber: PropTypes.number,
    totalReviews: PropTypes.number,
    verified: PropTypes.bool,
  }).isRequired,
};
