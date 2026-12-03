'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';

import { useTranslate } from 'src/locales/use-locales';
import { CURRENCIES, useCurrency } from 'src/context/currency';

// € / £ / $ choice for the approximate prices (prices stay in MAD, paid at pickup).

export default function CurrencyPopover({ sx }) {
  const { t } = useTranslate();
  const { currency, setCurrency } = useCurrency();
  const [anchorEl, setAnchorEl] = useState(null);

  return (
    <>
      <Button
        size="small"
        color="inherit"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        aria-label={t('currencyChoice')}
        title={t('currencyChoice')}
        sx={{
          minWidth: 0,
          px: 1,
          fontWeight: 700,
          // 44px tap area on phones without changing the look (the button is about 26x30px),
          // like the language and account buttons next to it
          '&::after': { content: '""', position: 'absolute', inset: '-7px -8px' },
          ...sx,
        }}
      >
        {CURRENCIES[currency].symbol}
      </Button>
      <Popover open={Boolean(anchorEl)} anchorEl={anchorEl} onClose={() => setAnchorEl(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <MenuList sx={{ minWidth: 170 }}>
          {Object.entries(CURRENCIES).map(([code, c]) => (
            <MenuItem key={code} selected={code === currency} onClick={() => { setCurrency(code); setAnchorEl(null); }}>
              {`${c.symbol}  ${code} · ${t(`currency${code}`)}`}
            </MenuItem>
          ))}
          <MenuItem disabled sx={{ whiteSpace: 'normal', typography: 'caption', opacity: '1 !important', color: 'text.secondary', maxWidth: 220 }}>
            {t('currencyNote')}
          </MenuItem>
        </MenuList>
      </Popover>
    </>
  );
}

CurrencyPopover.propTypes = { sx: PropTypes.object };
