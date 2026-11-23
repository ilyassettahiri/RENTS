import { frFR } from '@mui/x-date-pickers/locales';
// date-fns comes with @mui/x-date-pickers (AdapterDateFns already loads it); only its locales
// are used here.
// eslint-disable-next-line import/no-extraneous-dependencies
import { fr as dateFnsFr, enGB as dateFnsEnGB } from 'date-fns/locale';

// ----------------------------------------------------------------------
// Props for <LocalizationProvider dateAdapter={AdapterDateFns} {...datePickerLocale(lang)}>.
// Without them the calendars were US English on every page: "November 2026", "S M T W T F S"
// (weeks starting on Sunday), "Choose date", and typed dates month first (MM/DD/YYYY).
// French pages get French texts; English pages get British English (day first, Monday first).

export function datePickerLocale(language) {
  const isFr = String(language || '').startsWith('fr');
  return {
    adapterLocale: isFr ? dateFnsFr : dateFnsEnGB,
    localeText: isFr ? frFR.components.MuiLocalizationProvider.defaultProps.localeText : undefined,
  };
}
