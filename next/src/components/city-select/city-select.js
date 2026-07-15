import PropTypes from 'prop-types';

import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import InputAdornment from '@mui/material/InputAdornment';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export const cities = [
  { label: 'Agadir' },
  { label: 'Marrakech' },
  { label: 'Casablanca' },
  { label: 'Fes' },
  { label: 'Tangier' },
  { label: 'Rabat' },
  { label: 'Taghazout' },
  { label: 'Tetouan' },
  { label: 'Essaouira' },
  { label: 'Ouarzazate' },
  { label: 'Chefchaouen' },
  { label: 'Merzouga' },
  { label: 'Errachidia' },
  { label: 'Dakhla' },
  { label: 'Hoceima' },
];

// ----------------------------------------------------------------------

export default function CitySelect({
  label,
  error,
  helperText,
  hiddenLabel,
  placeholder,
  ...other
}) {
  const { multiple } = other;

  return (
    <Autocomplete
      options={cities}
      getOptionLabel={(option) => (typeof option === 'string' ? option : option.label)}
      autoHighlight={!multiple}
      disableCloseOnSelect={multiple}
      renderOption={(props, option) => {
        const city = getCity(option);

        if (!city?.label) {
          return null;
        }

        return (
          <li {...props} key={city.label}>
            {city.label}
          </li>
        );
      }}
      renderInput={(params) => {
        const baseField = {
          ...params,
          label,
          placeholder,
          error: !!error,
          helperText,
          hiddenLabel,
          inputProps: {
            ...params.inputProps,
            autoComplete: 'new-password',
          },
        };

        if (multiple) {
          return <TextField {...baseField} />;
        }

        return (
          <TextField
            {...baseField}
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <InputAdornment position="start" sx={{ pl: 0.5 }}>
                  <Iconify icon="carbon:map" width={18} sx={{ color: 'text.disabled' }} />
                </InputAdornment>
              ),
            }}
          />
        );
      }}
      renderTags={(selected, getTagProps) =>
        selected.map((option, index) => {
          const city = getCity(option);

          return (
            <Chip
              {...getTagProps({ index })}
              key={city.label}
              label={city.label}
              size="small"
              variant="soft"
            />
          );
        })
      }
      {...other}
    />
  );
}

CitySelect.propTypes = {
  error: PropTypes.bool,
  label: PropTypes.string,
  helperText: PropTypes.node,
  hiddenLabel: PropTypes.bool,
  placeholder: PropTypes.string,
};

// ----------------------------------------------------------------------

export function getCity(inputValue) {
  if (!inputValue) return { label: '' };

  const searchVal = typeof inputValue === 'string' ? inputValue : inputValue.label;
  const option = cities.find((city) => city.label === searchVal);

  return option || { label: searchVal };
}
