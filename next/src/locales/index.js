export * from './all-langs';

export * from './use-locales';

export * from './i18n-provider';

export * from './config-locales';

// './localization-provider' is not exported here any more: nothing uses it, and exporting it put
// the MUI date-picker code in every page that imports from 'src/locales'.

export * from './utils/number-format-locale';
