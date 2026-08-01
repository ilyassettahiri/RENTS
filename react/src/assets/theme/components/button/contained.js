import colors from "assets/theme/base/colors";
import typography from "assets/theme/base/typography";
import rgba from "assets/theme/functions/rgba";
import pxToRem from "assets/theme/functions/pxToRem";

const { white, text, info, secondary, dark } = colors;
const { size } = typography;

const contained = {
  base: {
    backgroundColor: white.main,
    color: text.main,
    minHeight: pxToRem(40),
    padding: `${pxToRem(9)} ${pxToRem(18)}`,
    fontSize: size.sm || pxToRem(14),
    boxShadow: `0 2px 6px ${rgba(dark.main, 0.08)}`,

    "&:hover": {
      backgroundColor: white.main,
      boxShadow: `0 4px 12px ${rgba(dark.main, 0.12)}`,
    },

    "&:focus:not(:hover)": {
      boxShadow: `0 0 0 3px ${rgba(info.main, 0.25)}`,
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
    backgroundColor: info.main,
    color: white.main,
    boxShadow: `0 4px 14px ${rgba(info.main, 0.35)}`,

    "&:hover": {
      backgroundColor: info.focus || info.main,
      boxShadow: `0 6px 18px ${rgba(info.main, 0.45)}`,
    },

    "&:focus:not(:hover)": {
      backgroundColor: info.focus || info.main,
      boxShadow: `0 0 0 3px ${rgba(info.main, 0.3)}`,
    },
  },

  secondary: {
    backgroundColor: secondary.main,
    color: white.main,
    boxShadow: `0 4px 14px ${rgba(secondary.main, 0.3)}`,

    "&:hover": {
      backgroundColor: secondary.focus || secondary.main,
      boxShadow: `0 6px 18px ${rgba(secondary.main, 0.4)}`,
    },

    "&:focus:not(:hover)": {
      backgroundColor: secondary.focus || secondary.main,
      boxShadow: `0 0 0 3px ${rgba(secondary.main, 0.3)}`,
    },
  },
};

export default contained;