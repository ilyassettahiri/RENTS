'use client';

import PropTypes from 'prop-types';
import { useCallback, useState } from 'react';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import { useTranslate, allLangs } from 'src/locales';
import { useSettingsContext } from 'src/components/settings/context';
import Image from 'src/components/image';

export default function LanguagePopover({ sx, ...other }) {
  const { t, onChangeLang, currentLang } = useTranslate();
  const settings = useSettingsContext();

  const [anchorEl, setAnchorEl] = useState(null);

  const handleOpen = useCallback((event) => {
    setAnchorEl(event.currentTarget);
  }, []);

  const handleClose = useCallback(() => {
    setAnchorEl(null);
  }, []);

  const handleChangeLang = useCallback(
    (newLang) => {
      onChangeLang(newLang);
      // Update theme direction based on the new language
      settings.onUpdate('themeDirection', newLang === 'ar' ? 'rtl' : 'ltr');
      handleClose();
    },
    [onChangeLang, settings, handleClose]
  );

  return (
    <>
      <IconButton
        aria-label={t('Language')}
        onClick={handleOpen}
        sx={{
          p: 0,
          ml: 2,
          width: 33,
          height: 33,
          // 44px tap area on phones without changing the look
          '&::after': { content: '""', position: 'absolute', inset: -6 },
          ...sx,
        }}
        {...other}
      >
        <Image
          src={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/icons/flags/${currentLang.countryCode}.webp`}
          ratio={{ xs: '6/4', md: '6/4' }}
          sx={{ borderRadius: 0.7 }}
          alt="" // the button already has a "Language" label
        />
      </IconButton>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        <MenuList sx={{ width: 160, minHeight: 72 }}>
          {allLangs?.map((option) => (
            <MenuItem
              key={option.value}
              selected={option.value === currentLang.value}
              onClick={() => handleChangeLang(option.value)}
              lang={option.value}
            >

              {option.label}
            </MenuItem>
          ))}
        </MenuList>
      </Popover>
    </>
  );
}

LanguagePopover.propTypes = {
  sx: PropTypes.object,
};
