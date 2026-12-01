'use client';

import dynamic from 'next/dynamic';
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
import Iconify from 'src/components/iconify';
import ReviewSummary from './review-summary';

// Loaded when it opens (it brought the sign-in form code into every page load).
const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });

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
        {/* Title & Count Badge, and who can review (only travellers who booked) */}
        <Box>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="h4" component="h2" sx={{ fontWeight: 800, fontSize: { xs: 22, md: 26 }, lineHeight: 1.25 }}>
            {t('Reviews')}
          </Typography>

          <Box
            sx={{
              px: 1.25,
              py: 0.25,
              borderRadius: '12px',
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main',
              fontWeight: 700,
              fontSize: '0.85rem',
            }}
          >
            {totalReviews}
          </Box>
        </Stack>
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.75, color: 'text.secondary' }}>
          <Iconify icon="solar:verified-check-bold" width={16} sx={{ color: 'success.main', flexShrink: 0 }} />
          <Typography variant="body2" sx={{ lineHeight: 1.4 }}>
            {t('reviewsVerifiedNote')}
          </Typography>
        </Stack>
        </Box>

        {/* Action Controls */}
        <Stack direction="row" spacing={1.5} alignItems="center">
          {/* Mobile Summary Trigger: hidden when there is nothing to summarise yet */}
          {Number(totalReviews) > 0 && (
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
          )}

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

      {loginDialogOpen && <LoginDialog open onClose={handleLoginDialogClose} />}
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
