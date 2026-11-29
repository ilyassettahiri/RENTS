/* eslint-disable import/no-named-as-default, class-methods-use-this */


import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';

import { unitKey, formatMad, priceUnit } from 'src/utils/price-display';

import { useGuidePrice } from 'src/context/currency';
import { useTranslate } from 'src/locales/use-locales';

// ----------------------------------------------------------------------



export default function ProductPrice({ price, per, category = '', priceSale = 0, fromCurrency = 'MAD', sx, ...other }) {



  const {t, currentLang } = useTranslate();



  const formatGuide = useGuidePrice(); // visitor's currency (€ £ $)


  return (
    <Stack direction="row" sx={{ typography: 'caption', ...sx }} {...other}>
      {/* MAD first (what is paid at pickup), visitor's currency as a guide */}
      {`${formatMad(price, currentLang.value, fromCurrency)} / ${priceUnit(t(unitKey(per, category)))}`}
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
  category: PropTypes.string,

  fromCurrency: PropTypes.string.isRequired,

  priceSale: PropTypes.number,
  sx: PropTypes.object,
};
