import typography from "assets/theme/base/typography";
import borders from "assets/theme/base/borders";
import pxToRem from "assets/theme/functions/pxToRem";

const { fontWeightSemiBold, fontWeightBold } = typography;
const { borderRadius } = borders;

const root = {
  display: "inline-flex",
  justifyContent: "center",
  alignItems: "center",
  fontWeight: fontWeightSemiBold || fontWeightBold || 600,
  borderRadius: borderRadius.lg || pxToRem(10),
  lineHeight: 1.4,
  textAlign: "center",
  textTransform: "none", // Modern SaaS non-uppercase
  letterSpacing: "0.2px",
  userSelect: "none",
  whiteSpace: "nowrap",
  transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",

  "&:hover": {
    transform: "translateY(-1px)",
  },

  "&:active": {
    transform: "scale(0.98)",
  },

  "&:disabled": {
    pointerEvents: "none",
    opacity: 0.5,
    boxShadow: "none !important",
    transform: "none !important",
  },

  "& .material-icons, .material-icons-round, svg": {
    fontSize: `${pxToRem(18)} !important`,
    marginRight: pxToRem(6),
  },
};

export default root;