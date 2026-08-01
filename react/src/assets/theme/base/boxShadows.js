// Soft UI Dashboard PRO React Base Styles
import colors from "assets/theme/base/colors";

// Soft UI Dashboard PRO React Helper Functions
import boxShadow from "assets/theme/functions/boxShadow";

const { black, info, inputColors } = colors;

/**
 * Single Unified Modern SaaS Ambient Shadow
 * Ultra-soft, multi-layered diffusion used universally across rents.ma
 */
const singleModernShadow = `${boxShadow([0, 0], [0, 0], black.main, 0.05)}, ${boxShadow(
  [0, 2],
  [6, -1],
  black.main,
  0.025
)}`;

const boxShadows = {
  // --- Universal Scale Tiers ---
  xs: singleModernShadow,
  sm: singleModernShadow,
  md: singleModernShadow,
  lg: singleModernShadow,
  xl: singleModernShadow,
  xxl: singleModernShadow,

  inset: "inset 0 2px 4px 0 rgba(0, 0, 0, 0.04)",

  // --- Specialized Component Shadows ---
  navbarBoxShadow: singleModernShadow,

  buttonBoxShadow: {
    main: singleModernShadow,
    stateOf: singleModernShadow,
    stateOfNotHover: boxShadow([0, 0], [0, 3], info.main, 0.25),
  },

  inputBoxShadow: {
    focus: boxShadow([0, 0], [0, 3], inputColors?.boxShadow || info.main, 0.2),
    error: "0 0 0 3px rgba(245, 54, 92, 0.2)",
    success: "0 0 0 3px rgba(45, 206, 137, 0.2)",
  },

  sliderBoxShadow: {
    thumb: singleModernShadow,
  },

  tabsBoxShadow: {
    indicator: singleModernShadow,
  },
};

export default boxShadows;