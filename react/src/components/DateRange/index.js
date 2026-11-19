/* eslint-disable react/prop-types */

import { useState } from 'react';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { inputBaseClasses } from '@mui/material/InputBase';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

dayjs.extend(isBetween);

// ----------------------------------------------------------------------

export default function DateRange({
  value = [null, null],
  onChange,
  minDate = dayjs(),
  maxDate,
  disabledDateRanges = [],
  sx,
  isMobile = false,
  startLabel = 'Check-in',
  endLabel = 'Check-out',
}) {
  const theme = useTheme();

  const [openStart, setOpenStart] = useState(false);
  const [openEnd, setOpenEnd] = useState(false);

  const startDate = value?.[0] ? dayjs(value[0]) : null;
  const endDate = value?.[1] ? dayjs(value[1]) : null;

  // Disable specific dates or date ranges
  const shouldDisableDate = (date) => {
    if (!disabledDateRanges || disabledDateRanges.length === 0) {
      return false;
    }
    return disabledDateRanges.some((range) =>
      dayjs(date).isBetween(range.start, range.end, 'day', '[]')
    );
  };

  const handleStartChange = (newStart) => {
    const updatedEnd = endDate && newStart && dayjs(newStart).isAfter(endDate) ? null : endDate;
    if (onChange) {
      onChange([newStart, updatedEnd]);
    }
    setOpenStart(false);
  };

  const handleEndChange = (newEnd) => {
    if (onChange) {
      onChange([startDate, newEnd]);
    }
    setOpenEnd(false);
  };

  // Custom styling matching FilterTime
  const pickerCalendarStyles = {
    '& .MuiPickersCalendarHeader-root': {
      px: 1,
      my: 0.5,
    },
    '& .MuiPickersCalendarHeader-label': {
      fontWeight: 700,
      fontSize: '0.95rem',
    },
    '& .MuiDayCalendar-weekDayLabel': {
      fontWeight: 600,
      color: 'text.secondary',
      fontSize: '0.8rem',
    },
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
    '& .MuiPickersDay-root.Mui-selected': {
      bgcolor: 'primary.main',
      color: 'primary.contrastText',
      fontWeight: 700,
      borderRadius: '10px',
      boxShadow: (th) => `0 4px 12px ${alpha(th.palette.primary.main, 0.4)}`,
    },
    '& .MuiPickersDay-root.Mui-disabled': {
      bgcolor: (th) => alpha(th.palette.grey[500], 0.1),
      color: (th) => alpha(th.palette.text.disabled, 0.6),
      borderRadius: '10px',
      textDecoration: 'line-through',
      opacity: 0.6,
    },
  };

  const sharedSlotProps = {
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
    desktopPaper: {
      sx: {
        borderRadius: '20px',
        ...pickerCalendarStyles,
      },
    },
    mobilePaper: {
      sx: {
        borderRadius: '24px',
        p: 1,
        maxHeight: '85vh',
        '& .MuiPickersLayout-root': {
          bgcolor: 'background.paper',
        },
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
  };

  return (
    // Day first (DD/MM/YYYY), like Moroccan and European sellers write dates: it was MM/DD/YYYY,
    // so "05/08" meant 8 May.
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        sx={{
          width: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          borderRadius: isMobile ? '16px' : '50px',
          bgcolor: isMobile
            ? (th) => alpha(th.palette.grey[500], 0.08)
            : 'transparent',
          px: 1.5,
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
        {/* START DATE (CHECK-IN) */}
        <DatePicker
          open={openStart}
          onOpen={() => setOpenStart(true)}
          onClose={() => setOpenStart(false)}
          label={startLabel}
          value={startDate}
          onChange={handleStartChange}
          minDate={minDate}
          maxDate={maxDate}
          shouldDisableDate={shouldDisableDate}
          format="DD/MM/YYYY"
          slots={{
            openPickerIcon: () => null,
          }}
          slotProps={{
            ...sharedSlotProps,
            field: {
              clearable: false,
            },
            textField: {
              fullWidth: true,
              variant: 'standard',
              onClick: () => setOpenStart(true),
              InputLabelProps: { shrink: true },
              inputProps: {
                placeholder: 'DD/MM/YYYY',
              },
              InputProps: {
                disableUnderline: true,
                sx: {
                  cursor: 'pointer',
                  typography: 'body2',
                  color: 'text.primary',
                  fontWeight: 600,
                  [`& .${inputBaseClasses.input}`]: {
                    cursor: 'pointer',
                    py: 0.75,
                    height: 'auto',
                    fontWeight: 600,
                    color: 'text.primary',
                    fontSize: '16px !important',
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
          }}
          sx={{ flex: 1 }}
        />

        {/* SEPARATOR */}
        <Typography variant="body2" sx={{ color: 'text.disabled', px: 0.5 }}>
          –
        </Typography>

        {/* END DATE (CHECK-OUT) */}
        <DatePicker
          open={openEnd}
          onOpen={() => setOpenEnd(true)}
          onClose={() => setOpenEnd(false)}
          label={endLabel}
          value={endDate}
          onChange={handleEndChange}
          minDate={startDate || minDate}
          maxDate={maxDate}
          shouldDisableDate={shouldDisableDate}
          format="DD/MM/YYYY"
          slots={{
            openPickerIcon: () => null,
          }}
          slotProps={{
            ...sharedSlotProps,
            field: {
              clearable: false,
            },
            textField: {
              fullWidth: true,
              variant: 'standard',
              onClick: () => setOpenEnd(true),
              InputLabelProps: { shrink: true },
              inputProps: {
                placeholder: 'DD/MM/YYYY',
              },
              InputProps: {
                disableUnderline: true,
                sx: {
                  cursor: 'pointer',
                  typography: 'body2',
                  color: 'text.primary',
                  fontWeight: 600,
                  [`& .${inputBaseClasses.input}`]: {
                    cursor: 'pointer',
                    py: 0.75,
                    height: 'auto',
                    fontWeight: 600,
                    color: 'text.primary',
                    fontSize: '16px !important',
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
          }}
          sx={{ flex: 1 }}
        />
      </Box>
    </LocalizationProvider>
  );
}