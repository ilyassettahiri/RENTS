/* eslint-disable import/no-named-as-default, class-methods-use-this */


import PropTypes from 'prop-types';

import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

// ----------------------------------------------------------------------

export default function FilterPrice({
  filterPrice,
  onChangeStartPrice,
  onChangeEndPrice,
  ...other
}) {
  return (
    <Stack spacing={2} direction="row" alignItems="center" divider={<div> - </div>} {...other}>
      <TextField
        size="small"
        // Prices are compared in MAD (was labelled "$", so typing 20 meant 20 MAD, about $2)
        label="Min (MAD)"
        type="number"
        value={filterPrice.start === 0 ? '' : filterPrice.start}
        onChange={onChangeStartPrice}
      />
      <TextField
        size="small"
        label="Max (MAD)"
        type="number"
        value={filterPrice.end === 0 ? '' : filterPrice.end}
        onChange={onChangeEndPrice}
      />
    </Stack>
  );
}

FilterPrice.propTypes = {
  filterPrice: PropTypes.shape({
    end: PropTypes.number,
    start: PropTypes.number,
  }),
  onChangeEndPrice: PropTypes.func,
  onChangeStartPrice: PropTypes.func,
};
