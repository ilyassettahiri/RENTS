import React from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';

import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PrintIcon from '@mui/icons-material/Print';

// Soft UI Components
import SoftButton from "components/SoftButton";
import SoftBadge from "components/SoftBadge";

// Dynamic status configuration mapping
const STATUS_CONFIG = {
  completed: { color: 'success', label: 'completed' },
  pending:   { color: 'warning', label: 'pending' },
  cancelled: { color: 'error',   label: 'cancelled' },
  in_progress: { color: 'info',  label: 'in_progress' },
};

const getStatusBadgeProps = (status) => {
  const normalized = status?.toLowerCase();
  return STATUS_CONFIG[normalized] || { color: 'secondary', label: status || 'default' };
};

export function CustomerDetailsToolbar({
  status,
  backLink,
  createdAt,
  idname,
  customerNumber,
  title,
  clickAddHandler,
  onPrintHandler,
}) {
  const { t } = useTranslation();
  const badgeProps = getStatusBadgeProps(status);

  return (
    <Stack 
      spacing={3} 
      direction={{ xs: 'column', md: 'row' }} 
      alignItems={{ xs: 'flex-start', md: 'center' }}
      justifyContent="space-between"
      sx={{ mb: { xs: 3, md: 5 }, p: 1 }}
    >
      {/* Left Column: Back button + Title & Status */}
      <Stack spacing={2} direction="row" alignItems="center">
        <IconButton 
          component={Link} 
          to={backLink}
          sx={{ 
            backgroundColor: 'action.hover', 
            '&:hover': { backgroundColor: 'action.selected' } 
          }}
        >
          <ArrowBackIcon color="secondary" />
        </IconButton>

        <Stack spacing={0.5}>
          <Stack spacing={1.5} direction="row" alignItems="center">
            <Typography variant="h4" fontWeight="bold">
              {t(idname)} #{customerNumber}
            </Typography>

             <SoftBadge status={status} />
          </Stack>

          <Typography variant="caption" color="textSecondary" fontWeight="regular">
            {createdAt ? format(parseISO(createdAt), 'd MMM yyyy, h:mm a') : ''}
          </Typography>
        </Stack>
      </Stack>

      {/* Right Column: Action Buttons */}
      <Stack spacing={1.5} direction="row" alignItems="center">
       

        <SoftButton 
          variant="gradient" 
          color="dark" 
          onClick={onPrintHandler}
          startIcon={<PrintIcon />}
        >
          {t('Print')}
        </SoftButton>
      </Stack>
    </Stack>
  );
}

CustomerDetailsToolbar.propTypes = {
  status: PropTypes.string.isRequired,
  backLink: PropTypes.string.isRequired,
  createdAt: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  idname: PropTypes.string.isRequired,
  customerNumber: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  clickAddHandler: PropTypes.func.isRequired,
  onPrintHandler: PropTypes.func,
};

CustomerDetailsToolbar.defaultProps = {
  onPrintHandler: () => window.print(),
};