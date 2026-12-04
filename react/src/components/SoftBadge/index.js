import PropTypes from "prop-types";
import Chip from "@mui/material/Chip";
import { useTranslation } from "react-i18next";

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    color: "#b45309",
    bgColor: "#fef3c7",
    muiColor: "warning",
  },
  upcoming: {
    label: "Upcoming",
    color: "#0369a1",
    bgColor: "#e0f2fe",
    muiColor: "info",
  },
  starting_today: {
    label: "Starting Today",
    color: "#4338ca",
    bgColor: "#e0e7ff",
    muiColor: "primary",
  },
  active: {
    label: "Active",
    color: "#15803d",
    bgColor: "#dcfce7",
    muiColor: "success",
  },
  ending_today: {
    label: "Ending Today",
    color: "#c2410c",
    bgColor: "#ffedd5",
    muiColor: "warning",
  },
  overdue: {
    label: "Overdue",
    color: "#b91c1c",
    bgColor: "#fee2e2",
    muiColor: "error",
  },
  completed: {
    label: "Completed",
    color: "#0f766e",
    bgColor: "#ccfbf1",
    muiColor: "success",
  },
  canceled: {
    label: "Canceled",
    color: "#475569",
    bgColor: "#f1f5f9",
    muiColor: "default",
  },
  rejected: {
    label: "Rejected",
    color: "#9f1239",
    bgColor: "#ffe4e6",
    muiColor: "error",
  },
  // Listing statuses (only "active" and "rented" are shown on rents.ma)
  inactive: {
    label: "Paused",
    color: "#475569",
    bgColor: "#e2e8f0",
    muiColor: "default",
  },
  maintenance: {
    label: "Maintenance",
    color: "#a16207",
    bgColor: "#fef9c3",
    muiColor: "warning",
  },
  draft: {
    label: "Draft",
    color: "#475569",
    bgColor: "#f1f5f9",
    muiColor: "default",
  },
  rented: {
    label: "Rented",
    color: "#0369a1",
    bgColor: "#e0f2fe",
    muiColor: "info",
  },
  archived: {
    label: "Archived",
    color: "#64748b",
    bgColor: "#f1f5f9",
    muiColor: "default",
  },
};

// MUI Chip only knows these colours. Theme-only names such as "dark" or "light" crashed the
// whole page (Chip reads palette[color].contrastText, which those don't have): e.g. a listing's
// page with a canceled booking ("dark") showed "This page could not be loaded".
const MUI_CHIP_COLORS = ["default", "primary", "secondary", "error", "info", "success", "warning"];
const EXTRA_COLORS = {
  dark: { backgroundColor: "#344767", color: "#fff" },
  light: { backgroundColor: "#e9ecef", color: "#344767" },
  white: { backgroundColor: "#fff", color: "#344767" },
};

// container / circular / indicator come from the old Soft UI badge; Chip doesn't use them and
// React warned about them reaching the page.
// eslint-disable-next-line no-unused-vars
function SoftBadge({ color, variant, badgeContent, children, label, status, booking, sx, size, container, circular, indicator, ...rest }) {
  const { t } = useTranslation();
  const config = status ? STATUS_CONFIG[status] : null;

  // Auto-format status text or fall back to standard label/children
  const badgeLabel =
    label ||
    // booking: one booking's status. French needs the feminine singular there ("Terminée",
    // "Annulée"); the shared words are masculine ("Actif" also names an online listing) or plural
    // (the filters). i18next context: "Completed_booking", else the plain key (English).
    (config ? t(config.label, booking ? { context: "booking" } : undefined) : null) ||
    (status ? status.replace(/_/g, " ") : null) ||
    badgeContent ||
    children;

  const requested = config ? config.muiColor : color;
  const chipColor = MUI_CHIP_COLORS.includes(requested) ? requested : "default";
  const statusStyle = config
    ? {
        backgroundColor: config.bgColor,
        color: config.color,
      }
    : EXTRA_COLORS[requested] || {};

  return (
    <Chip
      label={badgeLabel}
      color={chipColor}
      // MUI Chip variants are "filled" / "outlined" ("gradient" / "contained" were passed)
      variant={variant === "outlined" ? "outlined" : "filled"}
      sx={{
        fontSize: "13px",
        fontWeight: 600,
        height: "auto",
        padding: "5px 12px",
        borderRadius: "20px",
        border: "none",
        ...statusStyle,
        "& .MuiChip-label": {
          padding: 0,
          lineHeight: 1.2,
          textTransform: "capitalize",
          'html[lang="fr"] &': { textTransform: "none" },
        },
        ...sx,
      }}
      {...rest}
    />
  );
}

SoftBadge.defaultProps = {
  color: "default",
  variant: "filled",
};

SoftBadge.propTypes = {
  color: PropTypes.string,
  variant: PropTypes.string,
  size: PropTypes.string,
  badgeContent: PropTypes.node,
  children: PropTypes.node,
  label: PropTypes.node,
  booking: PropTypes.bool,
  status: PropTypes.oneOf([
    "pending",
    "upcoming",
    "starting_today",
    "active",
    "ending_today",
    "overdue",
    "completed",
    "canceled",
    "rejected",
    "inactive",
    "maintenance",
    "draft",
    "rented",
    "archived",
  ]),
  sx: PropTypes.object,
  container: PropTypes.bool,
  circular: PropTypes.bool,
  indicator: PropTypes.bool,
};

export default SoftBadge;