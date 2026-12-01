import { defaultFont } from 'src/theme/core/typography';

// ----------------------------------------------------------------------

export const STORAGE_KEY = 'app-settings';

export const defaultSettings = {
  colorScheme: 'light',
  direction: 'ltr',
  contrast: 'default',
  navLayout: 'vertical',
  // RENTS blue (the kit's green 'default' did not match rents.ma and the store app)
  primaryColor: 'cyan',
  navColor: 'integrate',
  compactLayout: true,
  fontFamily: defaultFont,
};
