// Soft UI Dashboard PRO React Helper Functions
import pxToRem from "assets/theme/functions/pxToRem";

const cardContent = {
  styleOverrides: {
    root: {
      marginTop: 0,
      marginBottom: 0,
      padding: `${pxToRem(20)} ${pxToRem(24)}`,

      // Overrides MUI's default last-child padding inflation
      "&:last-child": {
        paddingBottom: pxToRem(20),
      },
    },
  },
};

export default cardContent;