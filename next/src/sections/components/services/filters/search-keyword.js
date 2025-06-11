'use client';


import { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import TextField from '@mui/material/TextField';
import { filledInputClasses } from '@mui/material/FilledInput';

import Autocomplete, { autocompleteClasses } from '@mui/material/Autocomplete';
import InputAdornment from '@mui/material/InputAdornment';
import Iconify from 'src/components/iconify';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SearchIcon from 'src/assets/icons/SearchIcon';

// ----------------------------------------------------------------------

export default function SearchKeyword({ searchKeyword, onChangeKeyword, sx, keywordCategoryMap, onSearch, placeholder, mobileOpen }) {
  const [inputValue, setInputValue] = useState('');
  const autocompleteRef = useRef(null);
  const [open, setOpen] = useState(false);

  const handleInputChange = (event, newInputValue) => {
    setInputValue(newInputValue);
    onChangeKeyword(newInputValue);
  };

  const handleOptionSelect = (event, value) => {
    if (value) {
      const mappedCategory = keywordCategoryMap[value] || 'Uncategorized';

      onChangeKeyword(value);  // Call the onChangeKeyword with the selected value
      setInputValue(value);  // Update input value to selected value
      setOpen(false);

      // Trigger search immediately after selecting an option
      onSearch({
        searchKeyword: value,
        searchCategories: mappedCategory
      });

      mobileOpen.onFalse();

    }
  };

  return (
    <Autocomplete
      ref={autocompleteRef}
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

        ...sx }}
      options={Object.keys(keywordCategoryMap)}
      getOptionLabel={(option) => option}
      value={searchKeyword}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      onChange={handleOptionSelect}

      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      autoHighlight
      popupIcon={null}
      noOptionsText="No matches found"
      slotProps={{
        popper: { placement: 'bottom-start', sx: { minWidth: 320,  } },
        paper: { sx: { [` .${autocompleteClasses.option}`]: { pl: 0.75 } } },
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
                <SearchIcon width={28} height={28} color='white'


                />
              </InputAdornment>
            ),
            endAdornment: null,
            sx: { pb: 1, color: { xs: 'text.secondary', md: 'white' },
              backgroundColor: {
                xs: 'rgba(232,232,232, 1)',    // mobile
                md: 'rgba(255, 255, 255, 0.4)'
              },

             },
          }}
        />
      )}
      renderOption={(props, option, { inputValue: searchInputValue }) => { // Renamed the destructured variable
        const category = keywordCategoryMap[option] || 'Uncategorized';

        return (
          <Box
            component="li"
            {...props}
            onClick={() => {
              handleOptionSelect(null, option);
              setOpen(false);
            }}
            key={option}
            sx={{ display: 'flex', alignItems: 'center' }}
          >
            <Iconify icon="carbon:tag" sx={{ mr: 1.5, color: 'primary.main' }} />
            <div>
              <Typography variant="body2" sx={{ fontWeight: 'fontWeightMedium' }}>
                {option}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Category: {category}
              </Typography>
            </div>
          </Box>
        );
      }}
    />
  );
}

SearchKeyword.propTypes = {
  searchKeyword: PropTypes.string,
  onChangeKeyword: PropTypes.func.isRequired,
  sx: PropTypes.object,

  keywordCategoryMap: PropTypes.object.isRequired,
  onSearch: PropTypes.func.isRequired,
  mobileOpen: PropTypes.object.isRequired, // Add mobileOpen prop type
  placeholder: PropTypes.string,

};
