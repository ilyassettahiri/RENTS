/* eslint-disable import/no-named-as-default, class-methods-use-this */


import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useTranslate } from 'src/locales/use-locales';

import { fCurrency } from 'src/utils/format-number';

// ----------------------------------------------------------------------



const conversionRates = {
  MAD: 1,
  USD: 0.1,
  EUR: 0.1,
};

const languageCurrencyMap = {
  en: 'USD',
  fr: 'EUR',

};




export default function ProductPrice({ price,per, priceSale = 0, fromCurrency = 'MAD', sx, ...other }) {



  const {t, currentLang } = useTranslate();

  const toCurrency = languageCurrencyMap[currentLang.value] || 'MAD';



  const convertCurrency = (amount, from, to) => {
    if (from === to) return amount; // No conversion needed
    return amount * (conversionRates[to] / conversionRates[from]);
  };

  const convertedPrice = convertCurrency(price, fromCurrency, toCurrency);


  return (
    <Stack direction="row" sx={{ typography: 'caption', ...sx }} {...other}>
      {`${fCurrency(convertedPrice, { localeCode: currentLang.numberFormat?.code, currency: toCurrency })} / ${t(per || 'Day')}`}

      <Box
        component="span"
        sx={{
          ml: 0.5,
          color: 'text.disabled',
          textDecoration: 'line-through',
          fontWeight: 'fontWeightMedium',
        }}
      >
        {priceSale > 0 && fCurrency(priceSale)}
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
