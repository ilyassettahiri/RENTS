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
import InitialsAvatar from "components/InitialsAvatar";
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
  showName = false,
  clickAddHandler,
  // Default as a parameter: React 19 ignores defaultProps, so Print did nothing
  onPrintHandler = () => window.print(),
  showPrint = true,
  onDelete,
  deleteLabel = "Delete",
}) {
  const { t, i18n } = useTranslation();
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

        {/* showName (customers): the person's initials and name as the title, the number below */}
        {showName && <InitialsAvatar name={title} size={48} />}
        <Stack spacing={0.5} sx={{ minWidth: 0 }}>
          <Stack spacing={1.5} direction="row" alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="h4" fontWeight="bold" sx={{ textTransform: showName ? 'capitalize' : 'none' }}>
              {showName && title ? title : `${t(idname)} #${customerNumber}`}
            </Typography>

             <SoftBadge status={status} />
          </Stack>

          <Typography variant="caption" color="textSecondary" fontWeight="regular">
            {showName
              ? `${t(idname)} #${customerNumber}${createdAt ? ` · ${t('since')} ${format(parseISO(createdAt), 'd MMM yyyy')}` : ''}`
              // 24-hour time in French ("11:11", not "11:11 AM"), like the listing header
              : createdAt ? format(parseISO(createdAt), i18n.language === 'fr' ? 'd MMM yyyy, HH:mm' : 'd MMM yyyy, h:mm a') : ''}
          </Typography>
        </Stack>
      </Stack>

      {/* Right Column: Action Buttons */}
      <Stack spacing={1.5} direction="row" alignItems="center">
       

        {onDelete && (
          <SoftButton variant="outlined" color="error" onClick={onDelete}>
            {t(deleteLabel)}
          </SoftButton>
        )}
        {showPrint && (
          <SoftButton variant="gradient" color="dark" onClick={onPrintHandler} startIcon={<PrintIcon />}>
            {t('Print')}
          </SoftButton>
        )}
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
  showName: PropTypes.bool,
  customerNumber: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  clickAddHandler: PropTypes.func,
  onPrintHandler: PropTypes.func,
  showPrint: PropTypes.bool,
  onDelete: PropTypes.func,
  deleteLabel: PropTypes.string,
};