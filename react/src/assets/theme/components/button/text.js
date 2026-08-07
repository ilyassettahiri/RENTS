import colors from "assets/theme/base/colors";
import typography from "assets/theme/base/typography";
import rgba from "assets/theme/functions/rgba";
import pxToRem from "assets/theme/functions/pxToRem";

const { transparent, info, secondary, dark } = colors;
const { size } = typography;

const buttonText = {
  base: {
    backgroundColor: transparent.main,
    color: dark ? dark.main : "#1e293b",
    minHeight: pxToRem(40),
    padding: `${pxToRem(9)} ${pxToRem(18)}`,
    fontSize: size.sm || pxToRem(14),
    boxShadow: "none",

    "&:hover": {
      backgroundColor: rgba(dark ? dark.main : "#000", 0.06),
      boxShadow: "none",
    },

    "&:focus:not(:hover)": {
      boxShadow: `0 0 0 3px ${rgba(info.main, 0.2)}`,
    },

    "& .material-icons, .material-icons-round, svg": {
      fontSize: `${pxToRem(16)} !important`,
    },
  },

  small: {
    minHeight: pxToRem(32),
    padding: `${pxToRem(6)} ${pxToRem(14)}`,
    fontSize: size.xs || pxToRem(12),

    "& .material-icons, .material-icons-round, svg": {
      fontSize: `${pxToRem(14)} !important`,
    },
  },

  large: {
    minHeight: pxToRem(48),
    padding: `${pxToRem(12)} ${pxToRem(24)}`,
    fontSize: size.md || pxToRem(16),

    "& .material-icons, .material-icons-round, svg": {
      fontSize: `${pxToRem(20)} !important`,
    },
  },

  primary: {
    color: info.main,

    "&:hover": {
      color: info.focus || info.main,
      backgroundColor: rgba(info.main, 0.08),
    },

    "&:focus:not(:hover)": {
      backgroundColor: rgba(info.main, 0.12),
    },
  },

  secondary: {
    color: secondary.main,

    "&:hover": {
      color: secondary.focus || secondary.main,
      backgroundColor: rgba(secondary.main, 0.08),
    },

    "&:focus:not(:hover)": {
      backgroundColor: rgba(secondary.main, 0.12),
    },
  },
};

export default buttonText;