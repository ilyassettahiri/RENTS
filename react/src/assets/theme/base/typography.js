// Soft UI Dashboard PRO React Base Styles
import colors from "assets/theme/base/colors";

// Soft UI Dashboard PRO React Helper Functions
import pxToRem from "assets/theme/functions/pxToRem";

const { dark } = colors;

const baseProperties = {
  fontFamily: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',

  fontWeightLight: 400,
  fontWeightRegular: 500,
  fontWeightMedium: 500,
  fontWeightSemiBold: 700,
  fontWeightBold: 900,

  fontSizeXXS: pxToRem(13),
  fontSizeXS: pxToRem(14),
  fontSizeSM: pxToRem(14),
  fontSizeMD: pxToRem(17),
  fontSizeLG: pxToRem(19),
  fontSizeXL: pxToRem(22),
  fontSizeXXL: pxToRem(25),
};

const baseHeadingProperties = {
  fontFamily: baseProperties.fontFamily,
  color: dark.main,
  fontWeight: baseProperties.fontWeightBold, // 700 for punchy Poppins titles
  letterSpacing: "-0.02em", // Modern tight heading tracking
};

const baseDisplayProperties = {
  fontFamily: baseProperties.fontFamily,
  color: dark.main,
  fontWeight: baseProperties.fontWeightBold,
  lineHeight: 1.15,
  letterSpacing: "-0.03em",
};

const typography = {
  fontFamily: baseProperties.fontFamily,

  fontWeightLight: baseProperties.fontWeightLight,
  fontWeightRegular: baseProperties.fontWeightRegular,
  fontWeightMedium: baseProperties.fontWeightMedium,
  fontWeightSemiBold: baseProperties.fontWeightSemiBold,
  fontWeightBold: baseProperties.fontWeightBold,

  h1: {
    fontSize: pxToRem(40),
    lineHeight: 1.2,
    ...baseHeadingProperties,
  },

  h2: {
    fontSize: pxToRem(32),
    lineHeight: 1.25,
    ...baseHeadingProperties,
  },

  h3: {
    fontSize: pxToRem(24),
    lineHeight: 1.3,
    ...baseHeadingProperties,
    fontWeight: baseProperties.fontWeightSemiBold, // 600
  },

  h4: {
    fontSize: pxToRem(20),
    lineHeight: 1.35,
    ...baseHeadingProperties,
    fontWeight: baseProperties.fontWeightSemiBold, // 600
  },

  h5: {
    fontSize: pxToRem(18),
    lineHeight: 1.4,
    ...baseHeadingProperties,
    fontWeight: baseProperties.fontWeightSemiBold, // 600
  },

  h6: {
    fontSize: pxToRem(15),
    lineHeight: 1.45,
    ...baseHeadingProperties,
    fontWeight: baseProperties.fontWeightSemiBold, // 600
    letterSpacing: "-0.01em",
  },

  subtitle1: {
    fontFamily: baseProperties.fontFamily,
    fontSize: baseProperties.fontSizeMD, // 16px
    fontWeight: baseProperties.fontWeightMedium, // 500
    lineHeight: 1.5,
    color: dark.main,
  },

  subtitle2: {
    fontFamily: baseProperties.fontFamily,
    fontSize: baseProperties.fontSizeSM, // 14px
    fontWeight: baseProperties.fontWeightSemiBold, // 600
    lineHeight: 1.5,
    color: dark.main,
  },

  body1: {
    fontFamily: baseProperties.fontFamily,
    fontSize: baseProperties.fontSizeMD, // 16px standard body
    fontWeight: baseProperties.fontWeightRegular, // 400
    lineHeight: 1.6,
  },

  body2: {
    fontFamily: baseProperties.fontFamily,
    fontSize: baseProperties.fontSizeSM, // 14px secondary body
    fontWeight: baseProperties.fontWeightRegular, // 400
    lineHeight: 1.57,
  },

  button: {
    fontFamily: baseProperties.fontFamily,
    fontSize: baseProperties.fontSizeSM, // 14px
    fontWeight: baseProperties.fontWeightSemiBold, // 600
    lineHeight: 1.5,
    textTransform: "none", // Modern SaaS non-uppercase
    letterSpacing: "0.2px",
  },

  caption: {
    fontFamily: baseProperties.fontFamily,
    fontSize: baseProperties.fontSizeXS, // 12px
    fontWeight: baseProperties.fontWeightRegular, // 400
    lineHeight: 1.4,
  },

  overline: {
    fontFamily: baseProperties.fontFamily,
    fontSize: baseProperties.fontSizeXXS, // 11px
    fontWeight: baseProperties.fontWeightBold, // 700
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    lineHeight: 1.4,
  },

  d1: {
    fontSize: pxToRem(72),
    ...baseDisplayProperties,
  },

  d2: {
    fontSize: pxToRem(60),
    ...baseDisplayProperties,
  },

  d3: {
    fontSize: pxToRem(48),
    ...baseDisplayProperties,
  },

  d4: {
    fontSize: pxToRem(36),
    ...baseDisplayProperties,
  },

  d5: {
    fontSize: pxToRem(30),
    ...baseDisplayProperties,
  },

  d6: {
    fontSize: pxToRem(24),
    ...baseDisplayProperties,
  },

  size: {
    xxs: baseProperties.fontSizeXXS,
    xs: baseProperties.fontSizeXS,
    sm: baseProperties.fontSizeSM,
    md: baseProperties.fontSizeMD,
    lg: baseProperties.fontSizeLG,
    xl: baseProperties.fontSizeXL,
    xxl: baseProperties.fontSizeXXL,
  },

  lineHeight: {
    sm: 1.25,
    md: 1.5,
    lg: 1.75,
  },
};

export default typography;