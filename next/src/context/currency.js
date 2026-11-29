'use client';

import PropTypes from 'prop-types';
import { useMemo, useState, useEffect, useContext, useCallback, createContext } from 'react';

// Visitor's guide currency (€, £ or $) for the approximate amounts next to MAD prices. The choice
// is kept in this browser; the rates come from GET currency-rates (set in admin.rents.ma >
// Settings), with these defaults if the API can't be reached. Euro by default: most travellers
// to Morocco are European.

export const CURRENCIES = {
  EUR: { symbol: '€', label: 'Euro' },
  GBP: { symbol: '£', label: 'Pound' },
  USD: { symbol: '$', label: 'Dollar' },
};
const DEFAULT_RATES = { EUR: 0.092, GBP: 0.079, USD: 0.1 };
const STORAGE_KEY = 'rents_currency';

const CurrencyContext = createContext({ currency: 'EUR', rates: DEFAULT_RATES, setCurrency: () => {} });

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState('EUR');
  const [rates, setRates] = useState(DEFAULT_RATES);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && CURRENCIES[saved]) setCurrencyState(saved);
    } catch (e) {
      // private browsing: keep the default
    }
    let cancelled = false;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/currency-rates`, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const r = json?.data?.rates;
        if (!cancelled && r && Object.keys(DEFAULT_RATES).every((k) => Number(r[k]) > 0)) setRates(r);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const setCurrency = useCallback((code) => {
    if (!CURRENCIES[code]) return;
    setCurrencyState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch (e) {
      // ignore
    }
  }, []);

  const value = useMemo(() => ({ currency, rates, setCurrency }), [currency, rates, setCurrency]);
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

CurrencyProvider.propTypes = { children: PropTypes.node };

export function useCurrency() {
  return useContext(CurrencyContext);
}

/** (amount, lang, fromCurrency) => "≈ 9 €" in the visitor's currency, '' for non-MAD prices. */
export function useGuidePrice() {
  const { currency, rates } = useCurrency();
  return useCallback(
    (amount, lang = 'en', fromCurrency = 'MAD') => {
      const value = Number(amount) || 0;
      if (!value || (fromCurrency && fromCurrency !== 'MAD')) return '';
      const converted = value * (Number(rates[currency]) || DEFAULT_RATES[currency]);
      const formatted = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
        style: 'currency',
        currency,
        currencyDisplay: 'narrowSymbol', // "£" and "$" (French wrote "£GB" and "$US")
        maximumFractionDigits: converted >= 2 ? 0 : 1,
        minimumFractionDigits: 0,
      }).format(converted);
      return `≈ ${formatted}`;
    },
    [currency, rates]
  );
}
