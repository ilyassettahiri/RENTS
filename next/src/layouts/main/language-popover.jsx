'use client';


import PropTypes from 'prop-types';


import { useCallback } from 'react';

import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';

import { useTranslate,allLangs } from 'src/locales';


import { FlagIcon } from 'src/components/iconifyy';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import { useSettingsContext } from 'src/components/settings/context';

// ----------------------------------------------------------------------

export function LanguagePopover({  sx, ...other }) {
  const popover = usePopover();
  const settings = useSettingsContext();
  const { onChangeLang, currentLang } = useTranslate();



  const handleChangeLang = useCallback(
    (newLang) => {
      onChangeLang(newLang); // Update i18next language


      // Update theme direction if needed
      settings.onUpdate('themeDirection', newLang === 'ar' ? 'rtl' : 'ltr');
      popover.onClose();
    },
    [onChangeLang, settings, popover]
  );

  return (
    <>
      <IconButton
        aria-label="Open lang"


        onClick={popover.onOpen}
        sx={{
          p: 0,
          width: 40,
          height: 40,

          ...sx,
        }}
        {...other}
      >
        <FlagIcon code={currentLang.countryCode} />
      </IconButton>

      <CustomPopover open={popover.open} anchorEl={popover.anchorEl} onClose={popover.onClose}>
        <MenuList sx={{ width: 160, minHeight: 72 }}>
          {allLangs?.map((option) => (
            <MenuItem
              key={option.value}
              selected={option.value === currentLang.value}
              onClick={() => handleChangeLang(option.value)}
            >
              <FlagIcon code={option.countryCode} />
              {option.label}
            </MenuItem>
          ))}
        </MenuList>
      </CustomPopover>
    </>
  );
}


// PropTypes validation
LanguagePopover.propTypes = {

  sx: PropTypes.object,    // 'sx' should be an object
};
