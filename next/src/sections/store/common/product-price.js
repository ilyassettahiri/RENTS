/* eslint-disable import/no-named-as-default, class-methods-use-this */


import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useTranslate } from 'src/locales/use-locales';

import { formatMad, formatGuide, priceUnit } from 'src/utils/price-display';

// ----------------------------------------------------------------------



export default function ProductPrice({ price,per, priceSale = 0, fromCurrency = 'MAD', sx, ...other }) {



  const {t, currentLang } = useTranslate();


  return (
    <Stack direction="row" sx={{ typography: 'caption', ...sx }} {...other}>
      {/* MAD first (what is paid at pickup), visitor's currency as a guide */}
      {`${formatMad(price, currentLang.value, fromCurrency)} / ${priceUnit(t(per || 'Day'))}`}
      {formatGuide(price, currentLang.value, fromCurrency) && (
        <Box component="span" sx={{ ml: 0.75, color: 'text.secondary', fontWeight: 'fontWeightRegular' }}>
          ({formatGuide(price, currentLang.value, fromCurrency)})
        </Box>
      )}

      <Box
        component="span"
        sx={{
          ml: 0.5,
          color: 'text.disabled',
          textDecoration: 'line-through',
          fontWeight: 'fontWeightMedium',
        }}
      >
        {priceSale > 0 && formatMad(priceSale, currentLang.value, fromCurrency)}
      </Box>
    </Stack>
  );
}

ProductPrice.propTypes = {
  price: PropTypes.number,
  per: PropTypes.string.isRequired,

  fromCurrency: PropTypes.string.isRequired,

  priceSale: PropTypes.number,
  sx: PropTypes.object,
};
