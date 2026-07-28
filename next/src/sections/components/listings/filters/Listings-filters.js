'use client';

import PropTypes from 'prop-types';
import { useState, useCallback } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';

import Iconify from 'src/components/iconify';

import FilterTime from 'src/sections/components/listings/filters/filter-time';
import FilterGuests from './filter-guests';

// ----------------------------------------------------------------------

export default function ListingsFilters({ sx, ...other }) {
  const [departureDay, setDepartureDay] = useState([null, null]);
  const [guests, setGuests] = useState(1);

  const handleChangeDepartureDay = useCallback((newValue) => {
    setDepartureDay(newValue);
  }, []);

  const handleIncrementGuests = useCallback(() => {
    setGuests((prev) => prev + 1);
  }, []);

  const handleDecreaseGuests = useCallback(() => {
    setGuests((prev) => Math.max(1, prev - 1));
  }, []);

  return (
    <Stack
      spacing={2.5}
      alignItems={{ md: 'center' }}
      direction={{ xs: 'column', md: 'row' }}
      sx={{ p: 4, borderRadius: 2, bgcolor: 'background.neutral', ...sx }}
      {...other}
    >
      <FilterTime departureDay={departureDay} onChangeDepartureDay={handleChangeDepartureDay} />

      <Divider flexItem orientation="vertical" />

      <FilterGuests
        guests={guests}
        onDecreaseGuests={handleDecreaseGuests}
        onIncrementGuests={handleIncrementGuests}
      />

      <Button
        size="large"
        color="secondary"
        variant="contained"
        sx={{
          px: 0,
          flexShrink: 0,
          minWidth: { xs: 1, md: 48 },
        }}
      >
        <Iconify icon="carbon:search" />
      </Button>
    </Stack>
  );
}

ListingsFilters.propTypes = {
  sx: PropTypes.object,
};
