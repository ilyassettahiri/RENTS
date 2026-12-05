import React from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';

// @mui material components
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import ReplayIcon from '@mui/icons-material/Replay';
import KeyIcon from '@mui/icons-material/Key';
import AssignmentReturnIcon from '@mui/icons-material/AssignmentReturn';

// Soft UI Dashboard PRO React components
import SoftTypography from "components/SoftTypography";
import SoftButton from "components/SoftButton";
import SoftBadge from "components/SoftBadge";

export function OrderDetailsToolbar({
  status,
  backLink,
  createdAt,
  orderNumber,
  statusOptions,
  onChangeStatus,
  onEdit,
  onBookAgain,
  onSite = false,
}) {
  const { t } = useTranslation();

  // Actions follow the rental's real steps: accept -> picked up -> returned. "Complete" used to
  // show on bookings that had not even started; Edit was a small pencil inside the renter card.
  const editButton = onEdit ? (
    <SoftButton variant="outlined" color="secondary" onClick={onEdit} sx={{ px: 2 }} startIcon={<EditIcon />}>
      {t('Edit')}
    </SoftButton>
  ) : null;
  const cancelButton = (
    <SoftButton variant="outlined" color="error" onClick={() => onChangeStatus('canceled')} sx={{ px: 2 }}>
      {t('Cancel')}
    </SoftButton>
  );

  const renderStatusButton = () => {
    if (status === 'pending') {
      return (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <SoftButton variant="gradient" color="success" onClick={() => onChangeStatus('active')} sx={{ px: 3 }}>
            {t('Accept Reservation')}
          </SoftButton>
          <SoftButton variant="outlined" color="error" onClick={() => onChangeStatus('rejected')} sx={{ px: 2 }}>
            {t('Reject')}
          </SoftButton>
          {editButton}
        </Stack>
      );
    }

    if (['upcoming', 'starting_today'].includes(status)) {
      return (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <SoftButton variant="gradient" color="success" onClick={() => onChangeStatus('picked_up')} sx={{ px: 3 }} startIcon={<KeyIcon />}>
            {/* Activities, tours and services: nothing is picked up or returned */}
            {t(onSite ? 'Started' : 'Picked up')}
          </SoftButton>
          {editButton}
          {cancelButton}
        </Stack>
      );
    }

    if (['active', 'ending_today', 'overdue'].includes(status)) {
      return (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <SoftButton variant="gradient" color="info" onClick={() => onChangeStatus('completed')} sx={{ px: 3 }} startIcon={<AssignmentReturnIcon />}>
            {t(onSite ? 'Ended' : 'Returned')}
          </SoftButton>
          {editButton}
          {cancelButton}
        </Stack>
      );
    }

    // Finished (completed / canceled / rejected): the useful next step is booking them again
    return (
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {onBookAgain && (
          <SoftButton variant="gradient" color="info" onClick={onBookAgain} sx={{ px: 3 }} startIcon={<ReplayIcon />}>
            {t('Book again')}
          </SoftButton>
        )}
        {editButton}
      </Stack>
    );
  };

  const formattedDate = () => {
    if (!createdAt) return '';
    try {
      const dateObj = typeof createdAt === 'string' ? parseISO(createdAt) : createdAt;
      return format(dateObj, 'd MMM yyyy, HH:mm');
    } catch (e) {
      return String(createdAt);
    }
  };

  return (
    <Stack
      spacing={2}
      direction={{ xs: 'column', md: 'row' }}
      alignItems={{ xs: 'flex-start', md: 'center' }}
      justifyContent="space-between"
      sx={{ mb: { xs: 3, md: 4 } }}
    >
      <Stack spacing={1.5} direction="row" alignItems="center">
        <IconButton
          component={Link}
          to={backLink}
          size="small"
          sx={{
            bgcolor: '#f8fafc',
            border: '1px solid #e2e8f0',
            '&:hover': { bgcolor: '#f1f5f9' },
          }}
        >
          <ArrowBackIcon color="secondary" fontSize="small" />
        </IconButton>

        <Stack spacing={0.5}>
          <Stack spacing={1.5} direction="row" alignItems="center">
            <Typography variant="h4" fontWeight="700">
              {t('Reservation')} #{orderNumber}
            </Typography>
            <SoftBadge booking status={status} />
          </Stack>

          <Typography variant="body2" color="textSecondary" sx={{ fontSize: '13px' }}>
            {formattedDate()}
          </Typography>
        </Stack>
      </Stack>

      <Stack spacing={1.5} direction="row" alignItems="center">
        {renderStatusButton()}
      </Stack>
    </Stack>
  );
}

OrderDetailsToolbar.propTypes = {
  onSite: PropTypes.bool,
  onEdit: PropTypes.func,
  onBookAgain: PropTypes.func,
  status: PropTypes.string.isRequired,
  backLink: PropTypes.string.isRequired,
  createdAt: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]).isRequired,
  orderNumber: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  statusOptions: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
  onChangeStatus: PropTypes.func.isRequired,
};

export default OrderDetailsToolbar;