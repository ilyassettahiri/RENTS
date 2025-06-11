'use client';


import PropTypes from 'prop-types';
import { filledInputClasses } from '@mui/material/FilledInput';

import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import InputAdornment from '@mui/material/InputAdornment';
import { useTranslation } from 'react-i18next';

import CategoryIcon from 'src/assets/icons/CategoryIcon';
import LocationIcon from 'src/assets/icons/LocationIcon';


// ----------------------------------------------------------------------

const ICON_MAP = {
  location: LocationIcon,
  category: CategoryIcon,
  // Add more mappings as needed
};



export default function SearchCategories({ searchCategories, onChangeCategory,sx,categories, placeholder, icon }) {

  const { t } = useTranslation();
  const SelectedIcon = ICON_MAP[icon]
  return (
    <Autocomplete
      sx={{ width: 1,



        [`& .${filledInputClasses.root}`]: {
                  borderRadius: '50px',

                  bgcolor: {
                    xs: 'rgba(232,232,232,1)',
                    md: 'rgba(255,255,255,0.4)',
                  },


                  '&:hover, &.Mui-focused': {
                    bgcolor: {
                      xs: 'rgba(232,232,232,1)',
                      md: 'rgba(255,255,255,0.4)',
                    },
                  },
        },

        [`& .${filledInputClasses.input}`]: {
        typography: 'body1',
        '&::placeholder': {
          color: { xs: 'text.secondary', md: 'white' },
          opacity: 1,
        },
        },

        [`& .MuiAutocomplete-endAdornment`]: {
          color: { xs: 'text.secondary', md: 'white' },
          [`& .MuiIconButton-root`]: {
            color: { xs: 'text.secondary', md: 'white' }
          },
          [`& .MuiSvgIcon-root`]: {
            color: { xs: 'text.secondary', md: 'white' }
          },
        },

     }}
      options={categories.map((category) => category.label)}
      getOptionLabel={(option) => option}
      value={categories.find((cat) => cat.value === searchCategories)?.label || ''}
      onChange={(event, value) => {
        const selectedCategory = categories.find((cat) => cat.label === value);
        onChangeCategory(selectedCategory ? selectedCategory.value : '');
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          hiddenLabel
          placeholder={placeholder}
          InputProps={{
            ...params.InputProps,
            autoComplete: 'search',
            startAdornment: (
              <InputAdornment position="start">
                <SelectedIcon
                  width={24}
                  icon={icon}
                  color='white'
                />
              </InputAdornment>
            ),
            sx: { pb: 1, color: { xs: 'text.secondary', md: 'white' },
              backgroundColor: {
                xs: 'rgba(232,232,232, 1)',    // mobile
                md: 'rgba(255, 255, 255, 0.4)' // desktop
              },

             },
          }}
        />
      )}
      renderOption={(props, option) => (
        <li {...props} key={option}>

          {t(option)}
        </li>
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


};
