
import Box from "@mui/material/Box";
import { styled } from "@mui/material/styles";

export default styled(Box)(({ theme }) => {
  const { palette, typography, functions, boxShadows } = theme;

  const { white, dark, light, grey, gradients, secondary } = palette;
  const { size, fontWeightMedium, fontWeightBold } = typography;
  const { linearGradient, pxToRem } = functions;
  const { buttonBoxShadow } = boxShadows;

  return {
    height: "100%",

    "& .fc-media-screen": {
      height: "100%",
      color: dark.main,
    },

    "& .fc-theme-standard .fc-scrollgrid": {
      border: "none",
    },

    "& .fc-theme-standard thead tr th": {
      borderLeft: "none",
      borderRight: "none",
    },

    "& .fc-theme-standard td, .fc-theme-standard th": {
      borderColor: light.main,
    },

    "& .fc th": {
      textAlign: "center",
    },

    "& .fc .fc-col-header-cell-cushion": {
      fontSize: size.sm,
      fontWeight: fontWeightMedium,
      color: grey[500],
    },

    "& .fc .fc-daygrid-day-number": {
      color: grey[700],
      fontSize: size.sm,
      fontWeight: fontWeightMedium,
      width: "100%",
      textAlign: "center",
    },

    "& .fc-scrollgrid-section.fc-scrollgrid-section-header > td": {
      border: "none",
    },

    "& .fc-scrollgrid-section.fc-scrollgrid-section-body.fc-scrollgrid-section-liquid > td": {
      border: "none",
    },

    "& .fc-scrollgrid-sync-table": {
      height: "auto !important",
    },

    "& .fc .fc-view-harness-active > .fc-view": {
      position: "static",
      height: "100%",
    },

    "& .fc .fc-scroller-liquid-absolute": {
      position: "static",
    },

    "& .fc-daygrid-event": {
      margin: `${pxToRem(0.5)} ${pxToRem(2)}`,
      border: "none",
      borderRadius: pxToRem(5.6),
      fontSize: size.sm,
      fontWeight: fontWeightMedium,
    },

    "& .fc .fc-daygrid-body-unbalanced .fc-daygrid-day-events": {
      minHeight: pxToRem(32),
    },

    "& .fc-event-title": {
      padding: `${pxToRem(3)} ${pxToRem(4.8)} ${pxToRem(2.5)} !important`,
    },

    "& .fc-button, .fc-today-button, .fc-button:disabled": {
      backgroundColor: `${secondary.main} !important`,
      borderColor: `${secondary.main} !important`,
      fontSize: `${size.sm} !important`,
      boxShadow: `${buttonBoxShadow.main} !important`,
      opacity: "1 !important",
      transition: `all 150ms ease-in`,

      "&:hover, &:focus, &:active": {
        transform: "scale(1.02)",
        boxShadow: `${buttonBoxShadow.stateOf} !important`,
        backgroundColor: `${secondary.main} !important`,
        borderColor: `${secondary.main} !important`,
      },
    },

    "& .fc .fc-button .fc-icon": {
      fontSize: size.sm,
    },

    "& .fc-toolbar-title": {
      fontSize: `${size.lg} !important`,
      fontWeight: `${fontWeightBold} !important`,
    },

    "& .event-primary": {
      // background per status (these were empty, so every booking was the default blue)
      background: `${linearGradient(gradients.primary?.main || palette.primary.main, gradients.primary?.state || palette.primary.main)} !important`,
      border: "none",
      "& *": { color: white.main },
    },

    "& .event-secondary": {
      // background per status (these were empty, so every booking was the default blue)
      // grey like the page legend (the theme's secondary *gradient* is blue, same as info)
      background: `${linearGradient(palette.secondary.main, palette.secondary.focus)} !important`,
      border: "none",
      "& *": { color: white.main },
    },

    "& .event-info": {
      // background per status (these were empty, so every booking was the default blue)
      background: `${linearGradient(gradients.info?.main || palette.info.main, gradients.info?.state || palette.info.main)} !important`,
      border: "none",
      "& *": { color: white.main },
    },

    "& .event-success": {
      // background per status (these were empty, so every booking was the default blue)
      background: `${linearGradient(gradients.success?.main || palette.success.main, gradients.success?.state || palette.success.main)} !important`,
      border: "none",
      "& *": { color: white.main },
    },

    "& .event-warning": {
      // background per status (these were empty, so every booking was the default blue)
      background: `${linearGradient(gradients.warning?.main || palette.warning.main, gradients.warning?.state || palette.warning.main)} !important`,
      border: "none",
      "& *": { color: white.main },
    },

    "& .event-error": {
      // background per status (these were empty, so every booking was the default blue)
      background: `${linearGradient(gradients.error?.main || palette.error.main, gradients.error?.state || palette.error.main)} !important`,
      border: "none",
      "& *": { color: white.main },
    },

    "& .event-light": {
      // background per status (these were empty, so every booking was the default blue)
      background: `${linearGradient(gradients.light?.main || palette.light.main, gradients.light?.state || palette.light.main)} !important`,
      border: "none",
      "& *": { color: dark.main },
    },

    "& .event-dark": {
      // background per status (these were empty, so every booking was the default blue)
      background: `${linearGradient(gradients.dark?.main || palette.dark.main, gradients.dark?.state || palette.dark.main)} !important`,
      border: "none",
      "& *": { color: white.main },
    },
  };
});
