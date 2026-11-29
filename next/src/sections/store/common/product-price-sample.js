/* eslint-disable import/no-named-as-default, class-methods-use-this */


import PropTypes from 'prop-types';

import Stack from '@mui/material/Stack';

import { formatMad } from 'src/utils/price-display';

import { useGuidePrice } from 'src/context/currency';
import { useTranslate } from 'src/locales/use-locales';

// ----------------------------------------------------------------------



export default function ProductPriceSample({ price, priceSale = 0, fromCurrency = 'MAD', sx, ...other }) {


  const {t, currentLang } = useTranslate();


  const formatGuide = useGuidePrice(); // visitor's currency (€ £ $)


  return (
    <Stack  sx={{ typography: 'subtitle2', ...sx }} {...other}>
      {/* MAD first (what is paid at pickup), visitor's currency as a guide */}
      <span>
        {formatMad(price, currentLang.value, fromCurrency)}
        {formatGuide(price, currentLang.value, fromCurrency) && (
          <span style={{ marginLeft: 6, opacity: 0.6, fontWeight: 400, fontSize: '0.85em' }}>
            ({formatGuide(price, currentLang.value, fromCurrency)})
          </span>
        )}
      </span>


    </Stack>
  );
}

ProductPriceSample.propTypes = {
  price: PropTypes.number,
  per: PropTypes.string.isRequired,

  fromCurrency: PropTypes.string.isRequired,

  priceSale: PropTypes.number,
  sx: PropTypes.object,
};
