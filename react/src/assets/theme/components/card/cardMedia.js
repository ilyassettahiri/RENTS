// Soft UI Dashboard PRO React Base Styles
import borders from "assets/theme/base/borders";

// Soft UI Dashboard PRO React Helper Functions
import pxToRem from "assets/theme/functions/pxToRem";

const { borderRadius } = borders;

const cardMedia = {
  styleOverrides: {
    root: {
      borderRadius: borderRadius.lg,
      margin: `${pxToRem(12)} ${pxToRem(12)} 0`,
      overflow: "hidden",
      objectFit: "cover",
    },

    media: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
    },
  },
};

export default cardMedia;