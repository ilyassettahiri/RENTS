'use client';

import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import { alpha, useTheme } from '@mui/material/styles';
import { inputBaseClasses } from '@mui/material/InputBase';

import { DateRangePicker } from '@mui/x-date-pickers-pro';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function FilterTime({
  departureDay,
  onChangeDepartureDay,
  minDate = new Date(),
  maxDate,
  disabledDateRanges = [],
  sx,
  isMobile = false,
}) {
  const theme = useTheme();
  const { t } = useTranslation();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const shouldDisableDate = (date) => {
    if (date < today) {
      return true;
    }

    if (!disabledDateRanges || disabledDateRanges.length === 0) {
      return false;
    }
    return disabledDateRanges.some((range) => date >= range.start && date <= range.end);
  };

  const localeText = {
    start: t('StartDate') || 'Check-in',
    end: t('EndDate') || 'Check-out',
  };

  const formattedValue = [
    departureDay?.[0] ? new Date(departureDay[0]) : null,
    departureDay?.[1] ? new Date(departureDay[1]) : null,
  ];

  // Shared date-picker styles for both Mobile Dialog and Desktop Popper
  const pickerCalendarStyles = {
    /* --- CALENDAR HEADER & MONTH TITLES --- */
    '& .MuiPickersCalendarHeader-root': {
      px: 1,
      my: 0.5,
    },
    '& .MuiPickersCalendarHeader-label': {
      fontWeight: 700,
      fontSize: '0.95rem',
    },

    /* --- DAY HEADERS (Mon, Tue, Wed...) --- */
    '& .MuiDayCalendar-weekDayLabel': {
      fontWeight: 600,
      color: 'text.secondary',
      fontSize: '0.8rem',
    },

    /* --- AVAILABLE DATES --- */
    '& .MuiPickersDay-root:not(.Mui-disabled):not(.Mui-selected)': {
      color: 'text.primary',
      fontWeight: 600,
      borderRadius: '10px',
      fontSize: '0.875rem',
      '&:hover': {
        bgcolor: (th) => alpha(th.palette.primary.main, 0.12),
        color: 'primary.main',
      },
    },

    /* --- SELECTED DATE RANGE START/END --- */
    '& .MuiDateRangePickerDay-day.Mui-selected': {
      bgcolor: 'primary.main',
      color: 'primary.contrastText',
      fontWeight: 700,
      borderRadius: '10px',
      boxShadow: (th) => `0 4px 12px ${alpha(th.palette.primary.main, 0.4)}`,
    },

    /* --- RANGE HIGHLIGHT BETWEEN DATES --- */
    '& .MuiDateRangePickerDay-rangeIntervalDayHighlight': {
      bgcolor: (th) => alpha(th.palette.primary.main, 0.12),
    },

    /* --- UNAVAILABLE / DISABLED DATES --- */
    '& .MuiPickersDay-root.Mui-disabled': {
      bgcolor: (th) => alpha(th.palette.grey[500], 0.1),
      color: (th) => alpha(th.palette.text.disabled, 0.6),
      borderRadius: '10px',
      textDecoration: 'line-through',
      opacity: 0.6,
    },
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box
        sx={{
          width: 1,
          display: 'flex',
          alignItems: 'center',
          borderRadius: isMobile ? '16px' : '50px',
          bgcolor: isMobile
            ? (th) => alpha(th.palette.grey[500], 0.08)
            : 'transparent',
          px: 1,
          py: 0.5,
          transition: theme.transitions.create(['background-color', 'box-shadow']),
          '&:hover': {
            bgcolor: isMobile
              ? (th) => alpha(th.palette.grey[500], 0.12)
              : (th) => alpha(th.palette.action.hover, 0.04),
          },
          ...sx,
        }}
      >
        <DateRangePicker
          value={formattedValue}
          onChange={onChangeDepartureDay}
          minDate={minDate}
          maxDate={maxDate}
          shouldDisableDate={shouldDisableDate}
          localeText={localeText}
          slotProps={{
            textField: {
              fullWidth: true,
              variant: 'standard',
              InputProps: {
                disableUnderline: true,
                startAdornment: (
                  <InputAdornment position="start" sx={{ ml: 1, mr: 0.5 }}>
                    <Iconify
                      icon="solar:calendar-bold-duotone"
                      width={20}
                      sx={{ color: 'text.secondary' }}
                    />
                  </InputAdornment>
                ),
                sx: {
                  typography: 'body2',
                  color: 'text.primary',
                  fontWeight: 600,
                  [`& .${inputBaseClasses.input}`]: {
                    py: 0.75,
                    height: 'auto',
                    fontWeight: 600,
                    color: 'text.primary',
                    fontSize: '16px !important', // Prevents iOS mobile auto-zoom
                    [theme.breakpoints.up('sm')]: {
                      fontSize: '14px !important',
                    },
                    '&::placeholder': {
                      color: 'text.secondary',
                      opacity: 0.7,
                    },
                  },
                },
              },
            },

            // Desktop Popper Overlay Styling
            popper: {
              sx: {
                '& .MuiPaper-root': {
                  borderRadius: '20px',
                  mt: 1.5,
                  p: 1.5,
                  border: '1px solid',
                  borderColor: (th) => alpha(th.palette.divider, 0.15),
                  boxShadow: (th) =>
                    `0 16px 40px -4px ${alpha(th.palette.common.black, 0.16)}`,
                  ...pickerCalendarStyles,
                },
              },
            },

            // Mobile Dialog Sheet Styling
            mobilePaper: {
              sx: {
                borderRadius: '24px',
                p: 1,
                maxHeight: '85vh',
                '& .MuiPickersLayout-root': {
                  bgcolor: 'background.paper',
                },
                // Action Buttons (Cancel / OK) bar at bottom
                '& .MuiDialogActions-root': {
                  px: 2,
                  pb: 2,
                  pt: 1,
                  '& .MuiButton-root': {
                    borderRadius: '12px',
                    fontWeight: 700,
                    px: 2.5,
                  },
                },
                ...pickerCalendarStyles,
              },
            },
          }}
          sx={{
            width: 1,
            '& .MuiMultiInputDateRangeField-root': {
              alignItems: 'center',
            },
            '& .MuiInputLabel-root': {
              typography: 'body2',
              fontWeight: 500,
              color: 'text.secondary',
            },
          }}
        />
      </Box>
    </LocalizationProvider>
  );
}

FilterTime.propTypes = {
  departureDay: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)])
  ).isRequired,
  onChangeDepartureDay: PropTypes.func.isRequired,
  minDate: PropTypes.instanceOf(Date),
  maxDate: PropTypes.instanceOf(Date),
  disabledDateRanges: PropTypes.arrayOf(
    PropTypes.shape({
      start: PropTypes.instanceOf(Date).isRequired,
      end: PropTypes.instanceOf(Date).isRequired,
    })
  ),
  sx: PropTypes.object,
  isMobile: PropTypes.bool,
};
