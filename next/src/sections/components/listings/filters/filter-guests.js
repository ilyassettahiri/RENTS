'use client';


import PropTypes from 'prop-types';
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import InputBase, { inputBaseClasses } from '@mui/material/InputBase';
import IconButton, { iconButtonClasses } from '@mui/material/IconButton';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function FilterGuests({
  guests,
  onIncrementGuests,
  onDecreaseGuests,
  sx,
  ...other
}) {
  const totalGuests = guests.children + guests.adults;
  const { t } = useTranslation();

  const [open, setOpen] = useState(null);

  const handleOpen = useCallback((event) => {
    setOpen(event.currentTarget);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(null);
  }, []);

  return (
    <>
      <InputBase
        fullWidth
        value={totalGuests > 0 ? `${totalGuests} Guests` : ''}
        placeholder={t('Guest')}

        onClick={handleOpen}
        sx={{
          height: 52,

          [`& .${inputBaseClasses.input}`]: {
            typography: 'body0',
            willChange: 'transform, opacity',

            // If needed, override transition to use transform/opacity only
            transition: 'transform 0.3s ease, opacity 0.3s ease',

            '&::placeholder': {
                color: '#454F5B',
              },
          },
          ...sx,
        }}
        {...other}
      />

      <Popover
        open={!!open}
        onClose={handleClose}
        anchorEl={open}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: { width: 360, p: 3 },
          },
        }}
      >
        <Stack spacing={2.5} divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
          <Input
            title={t('Adults')}
            caption={t('Agesabove')}
            total={guests.adults}
            onDecrease={onDecreaseGuests}
            onIncrement={onIncrementGuests}
          />

          <Input
            title={t('Children')}
            caption={t('Ages')}
            total={guests.children}
            onDecrease={() => onDecreaseGuests('children')}
            onIncrement={() => onIncrementGuests('children')}
          />
        </Stack>
      </Popover>
    </>
  );
}

FilterGuests.propTypes = {
  guests: PropTypes.shape({
    adults: PropTypes.number,
    children: PropTypes.number,
  }),
  onDecreaseGuests: PropTypes.func,
  onIncrementGuests: PropTypes.func,
  sx: PropTypes.object,
};

// ----------------------------------------------------------------------

function Input({ title, caption, total, onDecrease, onIncrement }) {
  return (
    <Stack direction="row">
      <Stack spacing={0.5} sx={{ flexGrow: 1 }}>
        <Typography variant="subtitle0">{title}</Typography>
        <Typography variant="caption" sx={{ color: 'text.disabled' }}>
          {caption}
        </Typography>
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ width: 100, typography: 'subtitle0' }}
      >
        <IconButton
          disabled={total < 1}
          onClick={onDecrease}
          aria-label="Open subtract-alt"
          sx={{
            p: 0,
            [`&.${iconButtonClasses.disabled}`]: {
              opacity: 0.72,
            },
          }}
        >
          <Iconify icon="carbon:subtract-alt" />
        </IconButton>

        {total}

        <IconButton onClick={onIncrement} sx={{ p: 0 }} aria-label="Open add-alt">
          <Iconify icon="carbon:add-alt" />
        </IconButton>
      </Stack>
    </Stack>
  );
}

Input.propTypes = {
  caption: PropTypes.string,
  onDecrease: PropTypes.func,
  onIncrement: PropTypes.func,
  title: PropTypes.string,
  total: PropTypes.number,
};
