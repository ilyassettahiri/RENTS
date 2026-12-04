

import { forwardRef } from "react";

// prop-types is a library for typechecking of props.
import PropTypes from "prop-types";

// @mui material components
import MenuItem from "@mui/material/MenuItem";
import Icon from "@mui/material/Icon";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftTypography from "components/SoftTypography";

// custom styles for the NotificationItem
import { menuItem, menuImage } from "examples/Items/NotificationItem/styles";

import Image from "components/image"; 

dayjs.extend(relativeTime);


const NotificationItem = forwardRef(({ color, image, title, date, ...rest }, ref) => (
  // Wraps instead of one cut line: the menu showed "New Reservation Reservation From…" and never the
  // customer's name, with a sideways scrollbar (MenuItem keeps text on one line by default)
  <MenuItem {...rest} ref={ref} sx={(theme) => ({ ...menuItem(theme), whiteSpace: "normal", alignItems: "flex-start" })}>
    <SoftBox
      width="2.25rem"
      height="2.25rem"
      mt={0.25}
      mr={1.5}
      mb={0.25}
      flexShrink={0}
      overflow="hidden"
      borderRadius="lg"
      sx={(theme) => menuImage(theme, { color })}
    >
      {/* image: a listing picture path (shown from the listing-small folder) or a ready-made
          element (e.g. an icon). An element used to be turned into ".../storage[object Object]". */}
      {typeof image === "string" ? (
        <Image
          src={`${process.env.REACT_APP_IMAGE_LISTING_SMALL}${image}`}
          alt={title[0]}
          ratio="1/1"
          sx={{ width: 36, height: 36, borderRadius: "8px" }}
        />
      ) : (
        image
      )}
    </SoftBox>
    <SoftBox minWidth={0} flex={1}>
      <SoftTypography variant="button" fontWeight="bold" color="dark" display="block" lineHeight={1.3}>
        {title[0]}
      </SoftTypography>
      {title[1] && (
        <SoftTypography
          variant="caption"
          color="text"
          display="block"
          lineHeight={1.4}
          mt={0.25}
          sx={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", wordBreak: "break-word" }}
        >
          {title[1]}
        </SoftTypography>
      )}
      <SoftTypography
        variant="caption"
        color="secondary"
        sx={{
          display: "flex",
          alignItems: "center",
          mt: 0.5,
        }}
      >
        <SoftTypography variant="button" color="secondary">
          <Icon
            sx={{
              lineHeight: 1.2,
              mr: 0.5,
            }}
          >
            watch_later
          </Icon>
        </SoftTypography>
        {/* "il y a 5 minutes". The bell passed texts like "Just now" here, shown as "Invalid time value". */}
        {date && dayjs(date).isValid() ? dayjs(date).fromNow() : ""}
      </SoftTypography>
    </SoftBox>
  </MenuItem>
));

// settings default values for the props of NotificationItem
NotificationItem.defaultProps = {
  color: "dark",
};

// Typechecking props for the NotificationItem
NotificationItem.propTypes = {
  color: PropTypes.oneOf([
    "primary",
    "secondary",
    "info",
    "success",
    "warning",
    "error",
    "light",
    "dark",
  ]),
  image: PropTypes.node.isRequired,
  title: PropTypes.arrayOf(PropTypes.string).isRequired,
  date: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

export default NotificationItem;
