'use client';

import PropTypes from 'prop-types';
import { useRef, useState } from 'react';

import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import InputAdornment from '@mui/material/InputAdornment';
import Autocomplete, { autocompleteClasses } from '@mui/material/Autocomplete';

import { suggestionHint, matchesSuggestion } from 'src/utils/search-suggestions';

import SearchIcon from 'src/assets/icons/SearchIcon';
import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function SearchKeyword({
  searchKeyword,
  onChangeKeyword,
  sx,
  keywordCategoryMap,
  onSearch,
  onSubmit,
  placeholder,
  mobileOpen,
  autoFocus = false,

}) {
  const theme = useTheme();
  const [inputValue, setInputValue] = useState('');
  const autocompleteRef = useRef(null);
  const [open, setOpen] = useState(false);

  const { t } = useTranslate();

  const handleInputChange = (event, newInputValue) => {
    setInputValue(newInputValue);
    onChangeKeyword(newInputValue);
  };

  const handleOptionSelect = (event, value) => {
    if (value) {
      const mappedCategory = keywordCategoryMap[value] || 'Uncategorized';

      onChangeKeyword(value);
      setInputValue(value);
      setOpen(false);

      onSearch({
        searchKeyword: value,
        searchCategories: mappedCategory,
      });

      if (mobileOpen) mobileOpen.onFalse();
    }
  };

  // Enter runs the same search as the blue button. Before, Enter only picked a highlighted
  // suggestion, and most pages have none, so pressing Enter did nothing.
  const handleKeyDown = (event) => {
    if (event.key !== 'Enter' || event.nativeEvent?.isComposing || !onSubmit) return;

    const typed = inputValue.trim();
    const hasMatchingSuggestion =
      open && typed && Object.keys(keywordCategoryMap).some((k) => matchesSuggestion(k, typed));
    if (hasMatchingSuggestion) return; // let the Autocomplete select it (searches with its category)

    event.preventDefault();
    event.defaultMuiPrevented = true;
    setOpen(false);
    onSubmit();
  };

  // Open the suggestions only when one matches what was typed. Every search box passes an empty
  // suggestion list, so typing "scooter" showed "No matches found" although there are many
  // scooters (pressing Search did find them); guests gave up there.
  // Accents are ignored and other words match too ("aeroport", "taxi", "quad").
  const typedText = inputValue.trim();
  const hasSuggestion = Object.keys(keywordCategoryMap || {}).some((k) =>
    matchesSuggestion(k, typedText)
  );

  return (
    <Autocomplete
      clearText={t('Clear')}
      openText={t('Open')}
      closeText={t('Close')}
      onKeyDown={handleKeyDown}
      ref={autocompleteRef}
      options={Object.keys(keywordCategoryMap)}
      // Always filter on what was typed. MUI shows every option while the typed text equals the
      // selected value (true here on every keystroke), so "surf" listed cars, villas and boats.
      filterOptions={(options) => options.filter((option) => matchesSuggestion(option, typedText))}
      getOptionLabel={(option) => option}
      value={searchKeyword}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      onChange={handleOptionSelect}
      open={open && hasSuggestion}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      autoHighlight
      popupIcon={null}
      noOptionsText={t('No matches found')}
      slotProps={{
        popper: { placement: 'bottom-start', sx: { minWidth: 300 } },
        paper: {
          sx: {
            borderRadius: '16px',
            mt: 1,
            boxShadow: (th) => `0 12px 32px -4px ${alpha(th.palette.common.black, 0.12)}`,
            [`& .${autocompleteClasses.option}`]: { px: 2, py: 1.25 },
          },
        },
      }}
      sx={{ width: 1, ...sx }}
      renderInput={(params) => (
        <TextField
          {...params}
          hiddenLabel
          // No visible label (placeholder only): give screen readers the field's name
          inputProps={{ ...params.inputProps, 'aria-label': placeholder }}
          // The phone search sheet opened with nothing focused: visitors had to tap the field again.
          autoFocus={autoFocus}
          placeholder={placeholder}
          variant="standard"
          InputProps={{
            ...params.InputProps,
            disableUnderline: true,
            autoComplete: 'search',
            startAdornment: (
              <InputAdornment position="start" sx={{ ml: 1, mr: 0.5 }}>
                <SearchIcon width={20} height={20} color={theme.palette.text.secondary} />
              </InputAdornment>
            ),
            endAdornment: null,
            sx: {
              py: 1 ,
              px: 1,
              borderRadius: '12px',
              bgcolor: 'transparent',
              typography: 'body2',
              color: 'text.primary',
              '& input': {
                p: '0 !important',
                typography: 'body2',
                fontWeight: 600,

              },
            },
          }}
        />
      )}
      renderOption={(props, option) => (
          <Box
            component="li"
            {...props}
            onClick={() => handleOptionSelect(null, option)}
            key={option}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}
          >
            <Box
              sx={{
                p: 1,
                borderRadius: '10px',
                bgcolor: (th) => alpha(th.palette.primary.main, 0.08),
                color: 'primary.main',
                display: 'flex',
              }}
            >
              <Iconify icon="solar:magnifer-bold-duotone" width={18} />
            </Box>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {option}
              </Typography>
              {/* a readable hint instead of the raw category key ("cars") */}
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                {t(suggestionHint(option))}
              </Typography>
            </Box>
          </Box>
        )}
    />
  );
}

SearchKeyword.propTypes = {
  searchKeyword: PropTypes.string,
  onChangeKeyword: PropTypes.func.isRequired,
  sx: PropTypes.object,
  keywordCategoryMap: PropTypes.object.isRequired,
  onSearch: PropTypes.func.isRequired,
  onSubmit: PropTypes.func,
  mobileOpen: PropTypes.object,
  autoFocus: PropTypes.bool,
  placeholder: PropTypes.string,

};
