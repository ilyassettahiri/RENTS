// Soft UI Dashboard PRO React Base Styles
import colors from "assets/theme/base/colors";

const { info, dark } = colors;

const globals = {
  html: {
    scrollBehavior: "smooth",
  },
  "*, *::before, *::after": {
    margin: 0,
    padding: 0,
  },
  // Toasts (sonner): its styles use :where(), which counts for nothing, so the reset above removed
  // their padding and icon spacing: the message sat on the toast's edge, 21px tall, against the top
  // of the screen on phones. Same values as sonner's stylesheet.
  '[data-sonner-toast][data-styled="true"]': {
    padding: "16px",
  },
  "[data-sonner-toast] [data-icon]": {
    marginLeft: "var(--toast-icon-margin-start)",
    marginRight: "var(--toast-icon-margin-end)",
  },
  "[data-sonner-toast] [data-icon] svg": {
    marginLeft: "var(--toast-svg-margin-start)",
    marginRight: "var(--toast-svg-margin-end)",
  },
  "[data-sonner-toast] [data-button]:first-of-type": {
    marginLeft: "var(--toast-button-margin-start)",
    marginRight: "var(--toast-button-margin-end)",
  },
  "a, a:link, a:visited": {
    textDecoration: "none !important",
  },
  "a.link, .link, a.link:link, .link:link, a.link:visited, .link:visited": {
    color: `${dark.main} !important`,
    transition: "color 150ms ease-in !important",
  },
  "a.link:hover, .link:hover, a.link:focus, .link:focus": {
    color: `${info.main} !important`,
  },
};

export default globals;
