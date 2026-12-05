'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { inputBaseClasses } from '@mui/material/InputBase';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { datePickerLocale } from 'src/utils/date-picker-locale';


// ----------------------------------------------------------------------

export default function FilterTime({
  departureDay,
  onChangeDepartureDay,
  minDate = new Date(),
  maxDate,
  disabledDateRanges = [],
  sx,
  isMobile = false,
  // One date only (prices per hour, tour or trip): the end is set to the next day, so bookings
  // and availability keep working as a one-day range.
  singleDate = false,
  // Wording of the two dates. 'rental' (vehicles, gear): pickup / return, like the calendar title.
  // 'stay' (apartments, villas, riads): arrival / departure. Default: the generic start / end.
  dateLabels,
}) {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  // Calendar texts, month names and weekdays in the page language (see datePickerLocale).
  const pickerLocale = datePickerLocale(i18n?.language);
  // Dates are shown day first (dd/MM/yyyy), like most visitors write them (Europe, Morocco): it
  // was MM/dd/yyyy for everyone, so "05/08" could be read as 8 May instead of 5 August.

  // Short field labels ("Date de prise en charge" was cut off on phones); the calendar title and
  // the screen-reader label keep the full wording.
  const LABELS = {
    rental: { start: t('Pickup'), end: t('Return') },
    stay: { start: t('Arrival'), end: t('Departure') },
    // Activities, tours, excursions, services: nothing is picked up or returned
    event: { start: t('StartDate'), end: t('EndDate') },
  };
  const labels = LABELS[dateLabels] || { start: t('StartDate'), end: t('EndDate') };
  // Calendar title: was "Pickup date" for every listing, a flat included
  const TITLES = {
    stay: [t('Arrival date'), t('Departure date')],
    event: [t('StartDate'), t('EndDate')],
  };
  const [startTitle, endTitle] = TITLES[dateLabels] || [t('Pickup date'), t('Return date')];

  const [openStart, setOpenStart] = useState(false);
  const [openEnd, setOpenEnd] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDate = departureDay?.[0] ? new Date(departureDay[0]) : null;
  const endDate = departureDay?.[1] ? new Date(departureDay[1]) : null;

  const shouldDisableDate = (date) => {
    if (date < today) {
      return true;
    }

    if (!disabledDateRanges || disabledDateRanges.length === 0) {
      return false;
    }
    return disabledDateRanges.some((range) => date >= range.start && date <= range.end);
  };

  // Return must be at least the day after pickup: checkout refuses same-day ranges, so a same-day
  // pick used to end on "Choose your dates first" after the visitor thought they were done.
  const dayAfterStart = startDate
    ? new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + 1)
    : null;

  const handleStartChange = (newStart) => {
    if (singleDate) {
      const nextDay = newStart
        ? new Date(newStart.getFullYear(), newStart.getMonth(), newStart.getDate() + 1)
        : null;
      onChangeDepartureDay([newStart, nextDay]);
      setOpenStart(false);
      return;
    }
    const updatedEnd = endDate && newStart && newStart >= endDate ? null : endDate;
    onChangeDepartureDay([newStart, updatedEnd]);
    setOpenStart(false);
    // Go straight on to the return date while the visitor is still choosing.
    if (newStart && !updatedEnd) {
      setTimeout(() => setOpenEnd(true), 250);
    }
  };

  const handleEndChange = (newEnd) => {
    onChangeDepartureDay([startDate, newEnd]);
    setOpenEnd(false);
  };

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
    // The blank slots before the 1st of the month are "disabled" too: they showed as empty grey boxes
    '& .MuiPickersDay-root.Mui-disabled.MuiPickersDay-hiddenDaySpacingFiller': {
      bgcolor: 'transparent',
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
    <LocalizationProvider dateAdapter={AdapterDateFns} {...pickerLocale}>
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
          label={singleDate ? t('Date') : labels.start}
          // Tapping a day is enough (the mobile dialog also asked for "OK").
          closeOnSelect
          localeText={{ toolbarTitle: singleDate ? t('Date') : startTitle }}
          value={startDate}
          onChange={handleStartChange}
          minDate={minDate}
          maxDate={maxDate}
          shouldDisableDate={shouldDisableDate}
          format="dd/MM/yyyy"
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
              InputLabelProps: { shrink: true }, // Keeps label floating so placeholder shows
              inputProps: {
                placeholder: t('DD/MM/YYYY'),
                'aria-label': singleDate ? t('Date') : startTitle,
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

        {!singleDate && (
          <>
        {/* SEPARATOR */}
        <Typography variant="body2" sx={{ color: 'text.disabled', px: 0.5 }}>
          –
        </Typography>

        {/* END DATE (CHECK-OUT) */}
        <DatePicker
          open={openEnd}
          onOpen={() => setOpenEnd(true)}
          onClose={() => setOpenEnd(false)}
          label={labels.end}
          closeOnSelect
          localeText={{ toolbarTitle: endTitle }}
          value={endDate}
          onChange={handleEndChange}
          minDate={dayAfterStart || minDate}
          maxDate={maxDate}
          shouldDisableDate={shouldDisableDate}
          format="dd/MM/yyyy"
          slots={{
            openPickerIcon: () => null,
          }}
          slotProps={{
            ...sharedSlotProps,
            // The pickup day was crossed out like a day that isn't available: show it as the
            // start of the rental so the visitor sees where it begins.
            day: ({ day }) =>
              startDate && day && new Date(day).toDateString() === startDate.toDateString()
                ? {
                    title: startTitle,
                    sx: {
                      '&&&.Mui-disabled': {
                        bgcolor: (th) => alpha(th.palette.primary.main, 0.14),
                        color: 'primary.main',
                        textDecoration: 'none',
                        fontWeight: 700,
                        opacity: 1,
                      },
                    },
                  }
                : {},
            field: {
              clearable: false,
            },
            textField: {
              fullWidth: true,
              variant: 'standard',
              onClick: () => setOpenEnd(true),
              InputLabelProps: { shrink: true }, // Keeps label floating so placeholder shows
              inputProps: {
                placeholder: t('DD/MM/YYYY'),
                'aria-label': endTitle,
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
          </>
        )}
      </Box>
    </LocalizationProvider>
  );
}

FilterTime.propTypes = {
  singleDate: PropTypes.bool,
  dateLabels: PropTypes.oneOf(['rental', 'stay', 'event']),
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
