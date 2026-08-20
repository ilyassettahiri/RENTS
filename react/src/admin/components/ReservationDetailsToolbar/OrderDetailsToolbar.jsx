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
}) {
  const { t } = useTranslation();

  // Modern action buttons based on reservation lifecycle
  const renderStatusButton = () => {
    if (status === 'pending') {
      return (
        <Stack direction="row" spacing={1}>
          <SoftButton
            variant="contained"
            color="success"
            onClick={() => onChangeStatus('active')}
            sx={{ px: 3, py: 1.2 }}
          >
            <SoftTypography color="white" variant="caption" fontWeight="bold">
              {t('Accept Reservation')}
            </SoftTypography>
          </SoftButton>
          <SoftButton
            variant="outlined"
            color="error"
            onClick={() => onChangeStatus('rejected')}
            sx={{ px: 2.5, py: 1.2 }}
          >
            <SoftTypography color="error" variant="caption" fontWeight="bold">
              {t('Reject')}
            </SoftTypography>
          </SoftButton>
        </Stack>
      );
    }

    if (['active', 'starting_today', 'ending_today', 'overdue', 'upcoming'].includes(status)) {
      return (
        <Stack direction="row" spacing={1}>
          <SoftButton
            variant="contained"
            color="info"
            onClick={() => onChangeStatus('completed')}
            sx={{ px: 3, py: 1.2 }}
          >
            
              {t('Complete')}
          
          </SoftButton>
          <SoftButton
            variant="contained"
            color="error"
            onClick={() => onChangeStatus('canceled')}
            sx={{ px: 2.5, py: 1.2 }}
          >
            
              {t('Cancel')}
            
          </SoftButton>
        </Stack>
      );
    }

    return null;
  };

  const formattedDate = () => {
    if (!createdAt) return '';
    try {
      const dateObj = typeof createdAt === 'string' ? parseISO(createdAt) : createdAt;
      return format(dateObj, 'd MMM yyyy, h:mm a');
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
              Reservation #{orderNumber}
            </Typography>
            <SoftBadge status={status} />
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