import PropTypes from "prop-types";

// @fullcalendar core modules
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import frLocale from "@fullcalendar/core/locales/fr";
import enGbLocale from "@fullcalendar/core/locales/en-gb";
import { useTranslation } from "react-i18next";

// @mui material components
import Card from "@mui/material/Card";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Custom theme wrappers for FullCalendar Engine
import CalendarRoot from "examples/Calendar/CalendarRoot";

function EventCalendar({ header, ...rest }) {
  // Month, day names, buttons and screen-reader labels in the portal language (they were always
  // English: "December 2026", "Sunday"). Same setting as the main reservations calendar.
  const { i18n } = useTranslation();
  const fr = String(i18n.language || "").startsWith("fr");
  // Every colour the calendar styles define (CalendarRoot: .event-primary ... .event-dark). Only
  // "info" was allowed, so all bookings had the same colour and the listing page's status legend
  // (Active, Upcoming, Overdue, Completed, Canceled) matched nothing.
  const validClassNames = ["primary", "secondary", "info", "success", "warning", "error", "light", "dark"];

  // Convert semantic classification strings safely into matching dashboard styles
  const formattedEvents = rest.events
    ? rest.events.map((event) => ({
        ...event,
        className: validClassNames.includes(event.className)
          ? `event-${event.className}`
          : "event-info",
      }))
    : [];

  return (
    <Card sx={{ height: "100%", minHeight: "600px" }}>
      {/* Structural Headers Rendering */}
      {header && (header.title || header.date) && (
        <SoftBox pt={3} px={3} lineHeight={1.3}>
          {header.title && (
            <SoftTypography variant="h5" fontWeight="bold" textTransform="capitalize" color="dark">
              {header.title}
            </SoftTypography>
          )}
          {header.date && (
            <SoftTypography component="p" variant="button" color="text" fontWeight="medium" mt={0.5}>
              {header.date}
            </SoftTypography>
          )}
        </SoftBox>
      )}
      
      {/* Full Calendar Context Frame Container */}
      <CalendarRoot p={3}>
        <FullCalendar
          locales={[frLocale, enGbLocale]}
          locale={fr ? "fr" : "en-gb"}
          {...rest}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          events={formattedEvents}
          height="auto"
          stickyHeaderDates={true}
        />
      </CalendarRoot>
    </Card>
  );
}

EventCalendar.defaultProps = {
  header: {
    title: "",
    date: "",
  },
  events: [],
};

EventCalendar.propTypes = {
  header: PropTypes.shape({
    title: PropTypes.string,
    date: PropTypes.string,
  }),
  events: PropTypes.arrayOf(PropTypes.object),
};

export default EventCalendar;