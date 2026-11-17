/* eslint-disable import/no-named-as-default, class-methods-use-this */


import PropTypes from 'prop-types';

import { useTranslation } from 'react-i18next';


// ----------------------------------------------------------------------



// Prices in the seller dashboard are shown in MAD, the currency sellers set and get paid in.
// (It used to convert to "USD" in English and "EUR" in French at a fixed 1/10 rate, so a
// 100 MAD/day listing showed as "$10".)
export function formatMAD(amount, language) {
  const n = Number(amount);
  if (amount === null || amount === undefined || amount === "" || Number.isNaN(n)) return "—";
  return `${n.toLocaleString(language === "fr" ? "fr-FR" : "en-GB", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} MAD`;
}

export default function ProductPriceSample({ price }) {
  const { i18n } = useTranslation();
  return <>{formatMAD(price, i18n.language)}</>;
}

ProductPriceSample.propTypes = {
  price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  per: PropTypes.string,
  fromCurrency: PropTypes.string,

  priceSale: PropTypes.number,
  sx: PropTypes.object,
};
