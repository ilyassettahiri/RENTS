import PropTypes from "prop-types";
import Chip from "@mui/material/Chip";

function SoftBadge({ color, variant, badgeContent, children, label, status, sx, ...rest }) {
  const badgeLabel = label || status || badgeContent || children;

  // Map custom status colors if passing a status prop
  const statusColor =
    status ? (
      (status === 'completed' && 'success') ||
      (status === 'pending' && 'warning') ||
      (status === 'cancelled' && 'error') ||
      'default'
    ) : color;

  return (
    <Chip
      label={badgeLabel}
      color={statusColor}
      variant={variant}
      sx={{
        fontSize: "14px",
        fontWeight: 500,
        height: "auto",
        padding: "9px 14px",
        borderRadius: "25px",
        "& .MuiChip-label": {
          padding: 0,
          lineHeight: 1.2,
          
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
  variant: PropTypes.oneOf(["filled", "outlined"]),
  badgeContent: PropTypes.node,
  children: PropTypes.node,
  label: PropTypes.node,
  status: PropTypes.string,
  sx: PropTypes.object,
};

export default SoftBadge;