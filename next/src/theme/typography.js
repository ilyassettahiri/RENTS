import {  Poppins } from 'next/font/google';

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

export const primaryFont = Poppins({
  weight: ['500','700','900'],
  subsets: ['latin'],
  display: 'swap',
  fallback: ['Helvetica', 'Arial', 'sans-serif'],
});



// ----------------------------------------------------------------------

// LEARN MORE
// https://nextjs.org/docs/basic-features/font-optimization#google-fonts

// Line heights tightened on 2026-12-01: almost every style used 2–2.3, which left big gaps
// whenever text wrapped (headings, paragraphs, cards), most visibly on phones. Buttons keep
// 2.3 so their height doesn't change. The previous values are in git history.
export const typography = {
  fontFamily: primaryFont.style.fontFamily,
  fontSecondaryFamily: primaryFont.style.fontFamily,

  fontWeightMedium: 500,
  fontWeightSemiBold: 600,
  fontWeightBold: 700,
  h1: {
    fontWeight: 700,
    lineHeight: 1.3,
    fontSize: pxToRem(20),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 20, md: 20, lg: 20 }),
  },
  h2: {
    fontWeight: 700,
    lineHeight: 1.35,
    fontSize: pxToRem(18),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 18, md: 18, lg: 18 }),
  },
  h3: {
    fontWeight: 600,
    lineHeight: 1.4,
    fontSize: pxToRem(16),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },
  h4: {
    fontWeight: 600,
    lineHeight: 1.4,
    fontSize: pxToRem(16),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },
  h5: {
    fontWeight: 600,
    lineHeight: 1.4,
    fontSize: pxToRem(16),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },
  h6: {
    fontWeight: 600,
    lineHeight: 1.4,
    fontSize: pxToRem(16),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },

  subtitle0: {
    fontWeight: 600,
    lineHeight: 1.45,
    fontSize: pxToRem(15),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },

  body0: {
    fontWeight: 500,
    lineHeight: 1.6,
    fontSize: pxToRem(15),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 15, md: 15, lg: 15 }),
  },

  bodyh6: {
    fontWeight: 600,
    lineHeight: 1.45,
    fontSize: pxToRem(16),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
  },

  bodyh5: {
    fontWeight: 700,
    lineHeight: 1.35,
    fontSize: pxToRem(18),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 18, md: 20, lg: 20 }),
  },


  articleH1: {
    fontWeight: 900,
    lineHeight: 1.2,
    fontSize: pxToRem(40),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 40, md: 50, lg: 60 }),
  },


  homeH1: {
    fontWeight: 700,
    lineHeight: 1.25,
    fontSize: pxToRem(30),
    fontFamily: primaryFont.style.fontFamily,
    ...responsiveFontSizes({ sm: 30, md: 35, lg: 35 }),
  },


  subtitle1: {
    fontWeight: 500,
    lineHeight: 1.5,
    fontSize: pxToRem(16),
  },
  subtitle2: {
    fontWeight: 600,
    lineHeight: 1.5,
    fontSize: pxToRem(14),
  },
  body1: {
    lineHeight: 1.65,
    fontSize: pxToRem(16),
  },
  body2: {
    lineHeight: 1.6,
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
    lineHeight: 2.3,
    fontSize: pxToRem(14),
    // Labels as written. "capitalize" upper-cased every word of every button and tab:
    // "Voir Mes Réservations Et Les Montants Dus", which French never does.
    textTransform: 'none',
  },
};
