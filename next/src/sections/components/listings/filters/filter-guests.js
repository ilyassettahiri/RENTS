'use client';

import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function FilterGuests({
  guests = 1,
  onIncrementGuests,
  onDecreaseGuests,
  onChangeGuests,
  minGuests = 1,
  maxGuests = 20,
  isMobile = false,
  sx,
}) {
  const theme = useTheme();
  const { t } = useTranslation();

  // Safely extract numeric value
  const totalGuests = typeof guests === 'number' && !Number.isNaN(guests) ? guests : minGuests;

  const handleDecrease = (e) => {
    e.stopPropagation();
    if (onDecreaseGuests) {
      onDecreaseGuests();
    } else if (onChangeGuests && totalGuests > minGuests) {
      onChangeGuests(totalGuests - 1);
    }
  };

  const handleIncrement = (e) => {
    e.stopPropagation();
    if (onIncrementGuests) {
      onIncrementGuests();
    } else if (onChangeGuests && totalGuests < maxGuests) {
      onChangeGuests(totalGuests + 1);
    }
  };

  const guestLabel =
    totalGuests === 1
      ? `${totalGuests} ${t('Person') || 'Person'}`
      : `${totalGuests} ${t('Persons') || 'Persons'}`;

  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{
        width: 1,
        height: 48,
        px: 1.5,
        borderRadius: isMobile ? '16px' : '12px',
        bgcolor: isMobile
          ? alpha(theme.palette.grey[500], 0.08)
          : 'transparent',
        transition: theme.transitions.create(['background-color', 'box-shadow']),
        '&:hover': {
          bgcolor: isMobile
            ? alpha(theme.palette.grey[500], 0.12)
            : alpha(theme.palette.action.hover, 0.04),
        },
        ...sx,
      }}
    >
      {/* Icon & Label */}
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ minWidth: 0, flexGrow: 1 }}>
        <Iconify
          icon="solar:user-bold-duotone"
          width={22}
          sx={{ color: 'text.secondary', flexShrink: 0 }}
        />
        <Typography
          variant="body2"
          noWrap
          sx={{
            fontWeight: 600,
            color: 'text.primary',
            userSelect: 'none',
          }}
        >
          {guestLabel}
        </Typography>
      </Stack>

      {/* Plus / Minus Stepper */}
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flexShrink: 0 }}>
        <IconButton
          size="small"
          onClick={handleDecrease}
          disabled={totalGuests <= minGuests}
          aria-label={t('One person less')}
          sx={{
            width: 28,
            height: 28,
            p: 0,
            // 44px tap area on phones without changing the look
            '&::after': { content: '""', position: 'absolute', inset: -9 },
            border: '1px solid',
            borderColor: alpha(theme.palette.grey[500], 0.28),
            bgcolor: 'background.paper',
            color: 'text.primary',
            '&:hover': {
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              borderColor: 'primary.main',
            },
            '&.Mui-disabled': {
              opacity: 0.35,
            },
          }}
        >
          <Iconify icon="carbon:subtract" width={16} />
        </IconButton>

        <Typography
          variant="subtitle2"
          sx={{
            minWidth: 20,
            textAlign: 'center',
            fontWeight: 700,
            userSelect: 'none',
          }}
        >
          {totalGuests}
        </Typography>

        <IconButton
          size="small"
          onClick={handleIncrement}
          disabled={totalGuests >= maxGuests}
          aria-label={t('One person more')}
          sx={{
            width: 28,
            height: 28,
            p: 0,
            // 44px tap area on phones without changing the look
            '&::after': { content: '""', position: 'absolute', inset: -9 },
            border: '1px solid',
            borderColor: alpha(theme.palette.grey[500], 0.28),
            bgcolor: 'background.paper',
            color: 'text.primary',
            '&:hover': {
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              borderColor: 'primary.main',
            },
            '&.Mui-disabled': {
              opacity: 0.35,
            },
          }}
        >
          <Iconify icon="carbon:add" width={16} />
        </IconButton>
      </Stack>
    </Stack>
  );
}

FilterGuests.propTypes = {
  guests: PropTypes.number,
  onDecreaseGuests: PropTypes.func,
  onIncrementGuests: PropTypes.func,
  onChangeGuests: PropTypes.func,
  minGuests: PropTypes.number,
  maxGuests: PropTypes.number,
  isMobile: PropTypes.bool,
  sx: PropTypes.object,
};
