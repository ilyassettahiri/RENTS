'use client';

import PropTypes from 'prop-types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import useAuthDialog from 'src/hooks/use-authdialog';
import ChevronDownIcon from 'src/assets/icons/ChevronDownIcon';
import LoginDialog from 'src/sections/auth/login-dialog';
import ReviewSummary from './review-summary';

// ----------------------------------------------------------------------

export default function ReviewToolbar({
  sort,
  totalReviews,
  onOpenReview,
  onChangeSort,
  reviews,
  reviewNumber,
}) {
  const { t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState(null);
  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const handleWriteReviewClick = () => {
    requireAuth(onOpenReview);
  };

  const handleSummaryOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleSummaryClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={2}
        sx={{ mb: 3 }}
      >
        {/* Title & Count Badge */}
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            {t('Reviews')}
          </Typography>

          <Box
            sx={{
              px: 1.25,
              py: 0.25,
              borderRadius: '12px',
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
              color: 'primary.main',
              fontWeight: 700,
              fontSize: '0.85rem',
            }}
          >
            {totalReviews}
          </Box>
        </Stack>

        {/* Action Controls */}
        <Stack direction="row" spacing={1.5} alignItems="center">
          {/* Mobile Summary Trigger */}
          <Button
            size="medium"
            variant="outlined"
            onClick={handleSummaryOpen}
            endIcon={<ChevronDownIcon width={18} />}
            sx={{
              display: { md: 'none' },
              fontWeight: 600,
              borderRadius: 2,
              borderColor: (theme) => alpha(theme.palette.grey[500], 0.2),
            }}
          >
            {t('Summary')}
          </Button>

          {/* Write a Review Button */}
          <Button
            size="large"
            variant="contained"
            color="primary"
            onClick={handleWriteReviewClick}
            sx={{
              borderRadius: 2,
              px: 3,
              fontWeight: 700,
              textTransform: 'none',
              boxShadow: (theme) => `0 8px 20px ${alpha(theme.palette.primary.main, 0.28)}`,
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                boxShadow: (theme) => `0 12px 24px ${alpha(theme.palette.primary.main, 0.38)}`,
                transform: 'translateY(-1px)',
              },
            }}
          >
            {t('WriteaReview')}
          </Button>
        </Stack>
      </Stack>

      {/* Popover for ReviewSummary on Mobile */}
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleSummaryClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{
          paper: {
            sx: {
              width: 320,
              p: 1,
              mt: 1,
              borderRadius: 3,
              boxShadow: (theme) => `0 12px 32px ${alpha(theme.palette.common.black, 0.12)}`,
            },
          },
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
  totalReviews: PropTypes.number.isRequired,
  reviews: PropTypes.array.isRequired,
  reviewNumber: PropTypes.number.isRequired,
};
