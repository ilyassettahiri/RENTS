import { forwardRef } from "react";
import PropTypes from "prop-types";
import InputBase from "@mui/material/InputBase";
import InputAdornment from "@mui/material/InputAdornment";
import { styled } from "@mui/material/styles";

import { useSoftUIController } from "context";

const SoftInputRoot = styled(InputBase)(({ theme, ownerState }) => {
  const { palette } = theme || {};
  const { size, error, success, disabled, direction = "ltr" } = ownerState;

  // Colors
  const textColor = palette?.text?.main || "#0F172A"; // Slate 900
  const placeholderColor = palette?.text?.secondary || "#64748B"; // Slate 500
  const bgNormal = disabled ? (palette?.grey?.[200] || "#E2E8F0") : "#F1F5F9"; // Light Gray
  const bgFocus = "#FFFFFF";

  let borderColor = "rgba(203, 213, 225, 0.8)"; // Slate 300
  let focusColor = palette?.info?.main || "#3B82F6";
  let focusShadow = "0 0 0 3px rgba(59, 130, 246, 0.18)";

  if (error) {
    borderColor = palette?.error?.main || "#EF4444";
    focusColor = palette?.error?.main || "#EF4444";
    focusShadow = "0 0 0 3px rgba(239, 68, 68, 0.18)";
  } else if (success) {
    borderColor = palette?.success?.main || "#10B981";
    focusColor = palette?.success?.main || "#10B981";
    focusShadow = "0 0 0 3px rgba(16, 185, 129, 0.18)";
  }

  // Heights
  const minHeight = size === "small" ? "42px" : size === "large" ? "54px" : "48px";
  const fontSize =
    size === "small"
      ? "0.875rem"
      : size === "large"
      ? "1.05rem"
      : "0.9375rem";

  const paddingX = size === "small" ? "12px" : size === "large" ? "18px" : "16px";

  return {
    width: "100%",
    minHeight,
    fontSize,
    fontWeight: 400,
    color: textColor,
    direction,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: paddingX,
    paddingRight: paddingX,
    gap: "10px",

    backgroundColor: bgNormal,
    border: `1px solid ${borderColor}`,
    borderRadius: "12px",
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",

    "&:hover": {
      borderColor: error || success ? borderColor : "#94A3B8",
      backgroundColor: disabled ? bgNormal : "#E2E8F0",
    },

    "&.Mui-focused": {
      borderColor: focusColor,
      boxShadow: focusShadow,
      backgroundColor: bgFocus,
      outline: 0,
    },

    // Native <input> styling: flex-1 forces icon to the far edge
    "& .MuiInputBase-input": {
      padding: 0,
      color: "inherit",
      flex: 1,
      minWidth: 0,
      width: "100%",
      height: "100%",
      border: "none",
      outline: "none",
      backgroundColor: "transparent",
      textAlign: direction === "rtl" ? "right" : "left",
      "&::placeholder": {
        color: placeholderColor,
        opacity: 1,
        textAlign: direction === "rtl" ? "right" : "left",
      },
    },

    // Icon Container pinned to far right / far left
    "& .MuiInputAdornment-root": {
      color: placeholderColor,
      margin: 0,
      flexShrink: 0,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      "& .MuiIcon-root, & svg, & button": {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size === "small" ? "1.15rem" : size === "large" ? "1.4rem" : "1.25rem",
      },
    },

    "&.Mui-disabled": {
      opacity: 0.65,
      cursor: "not-allowed",
    },
  };
});

const SoftInput = forwardRef(({ size, icon, error, success, disabled, direction: customDirection, ...rest }, ref) => {
  let contextDirection = "ltr";

  try {
    const [controller] = useSoftUIController() || [];
    if (controller?.direction) contextDirection = controller.direction;
  } catch (e) {
    // Context fallback
  }

  const direction = customDirection || contextDirection || "ltr";

  const hasIcon = Boolean(icon && icon.component);
  const iconDirection = icon?.direction || "none";

  let startAdornment = null;
  let endAdornment = null;

  if (hasIcon) {
    const adornment = (
      <InputAdornment
        position={iconDirection === "left" ? "start" : "end"}
        sx={{ color: "text.secondary", m: 0, flexShrink: 0 }}
      >
        {icon.component}
      </InputAdornment>
    );

    if (iconDirection === "left") {
      startAdornment = adornment;
    } else if (iconDirection === "right") {
      endAdornment = adornment;
    }
  }

  return (
    <SoftInputRoot
      {...rest}
      ref={ref}
      disabled={disabled}
      startAdornment={startAdornment}
      endAdornment={endAdornment}
      ownerState={{ size, error, success, disabled, direction }}
    />
  );
});

SoftInput.displayName = "SoftInput";

SoftInput.defaultProps = {
  size: "medium",
  icon: {
    component: false,
    direction: "none",
  },
  error: false,
  success: false,
  disabled: false,
  direction: "ltr",
};

SoftInput.propTypes = {
  size: PropTypes.oneOf(["small", "medium", "large"]),
  icon: PropTypes.shape({
    component: PropTypes.oneOfType([PropTypes.node, PropTypes.bool]),
    direction: PropTypes.oneOf(["none", "left", "right"]),
  }),
  error: PropTypes.bool,
  success: PropTypes.bool,
  disabled: PropTypes.bool,
  direction: PropTypes.oneOf(["ltr", "rtl"]),
};

export default SoftInput;