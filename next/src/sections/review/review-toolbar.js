'use client';




import { useState, useCallback, useEffect } from 'react';

import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import Popover from '@mui/material/Popover';
import Iconify from 'src/components/iconify';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import useAuthDialog from 'src/hooks/use-authdialog';
import ChevronDownIcon from 'src/assets/icons/ChevronDownIcon';

import FormControl from '@mui/material/FormControl';
import Select, { selectClasses } from '@mui/material/Select';
import LoginDialog from 'src/sections/auth/login-dialog';
import ReviewSummary from './review-summary';

// ----------------------------------------------------------------------

const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'popular', label: 'Popular' },
];

// ----------------------------------------------------------------------

export default function ReviewToolbar({ sort, totalReviews, onOpenReview, onChangeSort, reviews, reviewNumber }) {

  const { t } = useTranslation();

  const [anchorEl, setAnchorEl] = useState(null);
  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const handleWriteReviewClick = () => {
    requireAuth(onOpenReview); // This ensures authentication is required before opening the review form
  };

  const handleSummaryOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleSummaryClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl); // Check if Popover is open


  return (

      <>

        <Stack
          spacing={5}
          alignItems={{ md: 'center' }}
          direction={{ xs: 'column', md: 'row' }}
          sx={{ mb: 5 }}
        >




            <Typography
              variant="h4"
              sx={{
                display: { xs: 'block', md: 'block' }, // Only visible on larger screens
                width: 1,
              }}
            >
              {totalReviews} {t('Reviews')}
            </Typography>


          <Stack direction="row" spacing={2} flexShrink={0} alignItems="center" justifyContent="flex-end">

              <Button
                size="large"
                variant="contained"
                onClick={handleSummaryOpen}
                endIcon={<ChevronDownIcon />}
              >
                {t('Summary')}
              </Button>




            <Button size="large" variant="contained" color="primary" onClick={handleWriteReviewClick}>
            {t('WriteaReview')}
            </Button>
          </Stack>
        </Stack>



              {/* Popover for ReviewSummary */}
        <Popover
          open={open}
          anchorEl={anchorEl}
          onClose={handleSummaryClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'center',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'center',
          }}

        >
          <ReviewSummary reviews={reviews} reviewNumber={reviewNumber} />
        </Popover>


        <LoginDialog open={loginDialogOpen} onClose={handleLoginDialogClose} />

      </>


  );
}

ReviewToolbar.propTypes = {
  onChangeSort: PropTypes.func,
  onOpenReview: PropTypes.func,
  sort: PropTypes.string,
  totalReviews: PropTypes.number,
  reviews: PropTypes.array.isRequired, // Updated to require reviews array
    reviewNumber: PropTypes.number.isRequired,
};
