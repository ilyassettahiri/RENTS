import { Barlow, Public_Sans } from 'next/font/google';

// ----------------------------------------------------------------------

export function remToPx(value) {
  return Math.round(parseFloat(value) * 16);
}

export function pxToRem(value) {
  return `${value / 16}rem`;
}

export function responsiveFontSizes({ sm, md, lg }) {
  return {
    '@media (min-width:600px)': {
      fontSize: pxToRem(sm),
    },
    '@media (min-width:900px)': {
      fontSize: pxToRem(md),
    },
    '@media (min-width:1200px)': {
      fontSize: pxToRem(lg),
    },
  };
}

export const primaryFont = Public_Sans({
  weight: ['500','700','900'],
  subsets: ['latin'],
  display: 'swap',
  fallback: ['Helvetica', 'Arial', 'sans-serif'],
});



// ----------------------------------------------------------------------

// LEARN MORE
// https://nextjs.org/docs/basic-features/font-optimization#google-fonts

export const typography = {
  fontFamily: primaryFont.style.fontFamily,
  fontSecondaryFamily: primaryFont.style.fontFamily,

  fontWeightMedium: 500,
  fontWeightSemiBold: 600,
  fontWeightBold: 700,
  h1: {
    fontWeight: 700,
    lineHeight: 1.5,
    fontSize: pxToRem(22),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 22, md: 25, lg: 26 }),
  },
  h2: {
    fontWeight: 700,
    lineHeight: 1.5,
    fontSize: pxToRem(22),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 22, md: 25, lg: 26}),
  },
  h3: {
    fontWeight: 600,
    lineHeight: 28 / 18,
    fontSize: pxToRem(16),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },
  h4: {
    fontWeight: 600,
    lineHeight: 28 / 18,
    fontSize: pxToRem(16),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },
  h5: {
    fontWeight: 600,
    lineHeight: 28 / 18,
    fontSize: pxToRem(16),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },
  h6: {
    fontWeight: 600,
    lineHeight: 28 / 18,
    fontSize: pxToRem(16),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },

  subtitle0: {
    fontWeight: 600,
    lineHeight: 28 / 18,
    fontSize: pxToRem(15),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 15, md: 15, lg: 15 }),
  },

  body0: {
    fontWeight: 500,
    lineHeight: 28 / 18,
    fontSize: pxToRem(15),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 15, md: 15, lg: 15 }),
  },

  bodyh6: {
    fontWeight: 600,
    lineHeight: 28 / 18,
    fontSize: pxToRem(16),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },

  bodyh5: {
    fontWeight: 600,
    lineHeight: 28 / 18,
    fontSize: pxToRem(22),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 22, md: 22, lg: 22 }),
  },


  articleH1: {
    fontWeight: 700,
    lineHeight: 1.5,
    fontSize: pxToRem(40),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 40, md: 40, lg: 40 }),
  },


  homeH1: {
    fontWeight: 700,
    lineHeight: 1.5,
    fontSize: pxToRem(30),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 30, md: 30, lg: 30 }),
  },


  subtitle1: {
    fontWeight: 600,
    lineHeight: 1.5,
    fontSize: pxToRem(16),
  },
  subtitle2: {
    fontWeight: 600,
    lineHeight: 22 / 14,
    fontSize: pxToRem(14),
  },
  body1: {
    lineHeight: 1.5,
    fontSize: pxToRem(16),
  },
  body2: {
    lineHeight: 22 / 14,
    fontSize: pxToRem(14),
  },
  caption: {
    lineHeight: 1.5,
    fontSize: pxToRem(12),
  },
  overline: {
    fontWeight: 700,
    lineHeight: 1.5,
    fontSize: pxToRem(12),
    textTransform: 'uppercase',
  },
  button: {
    fontWeight: 700,
    lineHeight: 24 / 14,
    fontSize: pxToRem(14),
    textTransform: 'capitalize',
  },
};
