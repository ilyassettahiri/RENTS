'use client';

import PropTypes from 'prop-types';
import TextField from '@mui/material/TextField';
import Autocomplete, { autocompleteClasses } from '@mui/material/Autocomplete';
import InputAdornment from '@mui/material/InputAdornment';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import CategoryIcon from 'src/assets/icons/CategoryIcon';
import LocationIcon from 'src/assets/icons/LocationIcon';

// ----------------------------------------------------------------------

const ICON_MAP = {
  location: LocationIcon,
  category: CategoryIcon,
};

export default function SearchCategories({
  searchCategories,
  onChangeCategory,
  sx,
  categories,
  placeholder,
  icon,
  isMobile = false,
}) {
  const theme = useTheme();
  const { t } = useTranslation();
  const SelectedIcon = ICON_MAP[icon] || CategoryIcon;

  return (
    <Autocomplete
      sx={{ width: 1, ...sx }}
      options={categories.map((cat) => cat.label)}
      getOptionLabel={(option) => option}
      value={categories.find((cat) => cat.value === searchCategories)?.label || ''}
      onChange={(event, value) => {
        const selected = categories.find((cat) => cat.label === value);
        onChangeCategory(selected ? selected.value : '');
      }}
      slotProps={{
        popper: { placement: 'bottom-start', sx: { minWidth: 240 } },
        paper: {
          sx: {
            borderRadius: '16px',
            mt: 1,
            boxShadow: (th) => `0 12px 32px -4px ${alpha(th.palette.common.black, 0.12)}`,
            [`& .${autocompleteClasses.option}`]: { px: 2, py: 1 },
          },
        },
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          hiddenLabel
          placeholder={placeholder}
          variant="standard"
          InputProps={{
            ...params.InputProps,
            disableUnderline: true,
            autoComplete: 'search',
            startAdornment: (
              <InputAdornment position="start" sx={{ ml: 1, mr: 0.5 }}>
                <SelectedIcon width={18} height={18} color={theme.palette.text.secondary} />
              </InputAdornment>
            ),
            sx: {
              py: isMobile ? 1 : 0.5,
              px: 1,
              borderRadius: isMobile ? '12px' : '0px',
              bgcolor: isMobile ? (th) => alpha(th.palette.grey[500], 0.08) : 'transparent',
              typography: 'body2',
              color: 'text.primary',
              '& input': {
                p: '0 !important',
                typography: 'body2',
                fontWeight: 600,
                color: 'text.primary',
                '&::placeholder': {
                  color: 'text.secondary',
                  opacity: 0.7,
                },
              },
            },
          }}
        />
      )}
      renderOption={(props, option) => (
        <Box component="li" {...props} key={option}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {t(option)}
          </Typography>
        </Box>
      )}
    />
  );
}

SearchCategories.propTypes = {
  searchCategories: PropTypes.string,
  onChangeCategory: PropTypes.func,
  placeholder: PropTypes.string,
  sx: PropTypes.object,
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  icon: PropTypes.string,
  isMobile: PropTypes.bool,
};
