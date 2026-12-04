/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import frLocale from "@fullcalendar/core/locales/fr";
import enGbLocale from "@fullcalendar/core/locales/en-gb";

import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import CalendarRoot from "examples/Calendar/CalendarRoot";

import CrudService from "services/cruds-service";
import { withBookingTime } from "utils/booking-time";

// Reservations > Calendar: every booking on one month view, coloured by status, with a
// filter per listing; clicking a booking opens it. Before, a seller had to open the lists one
// by one to see which vehicle is booked when.

const STATUS_COLORS = {
  pending: "#f59e0b",
  upcoming: "#0ea5e9",
  starting_today: "#6366f1",
  active: "#16a34a",
  ending_today: "#ea580c",
  overdue: "#dc2626",
  completed: "#64748b",
};
const HIDDEN = ["canceled", "cancelled", "rejected"];

const selectStyle = {
  height: "36px",
  padding: "0 10px",
  border: "1px solid #d2d6da",
  borderRadius: "0.5rem",
  fontSize: "0.875rem",
  color: "#495057",
  background: "#fff",
  maxWidth: "100%",
};

function Legend({ t }) {
  return (
    <SoftBox display="flex" flexWrap="wrap" gap={1.5}>
      {Object.entries(STATUS_COLORS).map(([status, color]) => (
        <SoftBox key={status} display="flex" alignItems="center" gap={0.5}>
          <SoftBox width="10px" height="10px" borderRadius="50%" sx={{ bgcolor: color }} />
          <SoftTypography variant="caption" color="text">
            {t(status.replace("_", " ").replace(/^\w/, (c) => c.toUpperCase()))}
          </SoftTypography>
        </SoftBox>
      ))}
    </SoftBox>
  );
}

export default function ReservationCalendar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [listingFilter, setListingFilter] = useState("all");
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down("sm"), { noSsr: true });
  const locale = i18n.language === "fr" ? "fr-FR" : "en-GB";

  const { data, isLoading } = useQuery({
    queryKey: ["reservations"],
    queryFn: () => CrudService.getReservations(),
  });
  const rows = data?.data || [];

  const listings = useMemo(() => {
    const map = new Map();
    rows.forEach((r) => {
      const a = r.attributes || {};
      if (a.listing_id && !map.has(String(a.listing_id))) map.set(String(a.listing_id), a.title || `#${a.listing_id}`);
    });
    return [...map.entries()].sort((x, y) => x[1].localeCompare(y[1]));
  }, [rows]);

  const events = useMemo(
    () =>
      rows
        .filter((r) => {
          const a = r.attributes || {};
          if (HIDDEN.includes(a.status) || !a.reservationstart || !a.reservationsend) return false;
          return listingFilter === "all" || String(a.listing_id) === listingFilter;
        })
        .map((r) => {
          const a = r.attributes;
          const color = STATUS_COLORS[a.status] || "#64748b";
          return {
            id: String(r.id),
            title: `${a.name || ""}${listingFilter === "all" && a.title ? ` · ${a.title}` : ""}`,
            start: a.reservationstart,
            end: a.reservationsend,
            backgroundColor: color,
            borderColor: color,
            textColor: "#fff",
          };
        }),
    [rows, listingFilter]
  );

  // Phones: the month grid is narrow, so a readable list of the next 30 days goes under it
  const agenda = useMemo(() => {
    const now = Date.now();
    const limit = now + 30 * 864e5;
    return events
      .filter((e) => new Date(e.end).getTime() >= now && new Date(e.start).getTime() <= limit)
      .sort((x, y) => new Date(x.start) - new Date(y.start));
  }, [events]);
  const fmt = (iso) => new Date(iso).toLocaleString(locale, withBookingTime(iso, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));

  return (
    <SoftBox py={3}>
      <Card>
        <SoftBox p={2} display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={2}>
          <SoftBox>
            <SoftTypography variant="h5">{t("Booking calendar")}</SoftTypography>
            <SoftTypography variant="caption" color="text">
              {t("Tap a booking to open it, or tap a day (drag across days) to add a booking.")}
            </SoftTypography>
          </SoftBox>
          <select
            style={selectStyle}
            value={listingFilter}
            onChange={(e) => setListingFilter(e.target.value)}
            aria-label={t("Listing")}
          >
            <option value="all">{t("All listings")}</option>
            {listings.map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </SoftBox>
        <SoftBox px={2}>
          <Legend t={t} />
        </SoftBox>

        {isLoading ? (
          <SoftBox display="flex" justifyContent="center" py={8}>
            <CircularProgress size={28} />
          </SoftBox>
        ) : (
          <CalendarRoot p={2}>
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={
                isPhone
                  ? { left: "prev", center: "title", right: "next" }
                  : { left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek" }
              }
              locales={[frLocale, enGbLocale]}
              locale={i18n.language === "fr" ? "fr" : "en-gb"}
              events={events}
              eventClick={(info) => navigate(`/reservation/detail-reservation/${info.event.id}`)}
              // Tap a day (or drag across days) to add a booking for those dates, 09:00 to 09:00
              selectable
              selectMirror
              longPressDelay={300}
              // Touch screens only start a selection after a press-and-hold: a quick tap on a day
              // opens a one-day booking too (on a computer the click already goes through select)
              dateClick={(info) => {
                if (!window.matchMedia?.("(pointer: coarse)").matches) return;
                const pad = (n) => String(n).padStart(2, "0");
                const d = new Date(info.date);
                const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
                const at9 = (x) => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}T09:00`;
                navigate("/reservation/create-reservation", {
                  state: { booking: { listing_id: listingFilter !== "all" ? listingFilter : "", reservationstart: at9(d), reservationsend: at9(next) } },
                });
              }}
              select={(info) => {
                // on touch screens a one-day tap is handled by dateClick (avoid opening it twice)
                const oneDay = info.allDay && new Date(info.end) - new Date(info.start) <= 864e5;
                if (oneDay && window.matchMedia?.("(pointer: coarse)").matches) return;
                const pad = (n) => String(n).padStart(2, "0");
                const at9 = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T09:00`;
                const start = new Date(info.start);
                // month view: end is the day after the last selected day; one day = 24 h
                const end = new Date(info.end);
                navigate("/reservation/create-reservation", {
                  state: {
                    booking: {
                      listing_id: listingFilter !== "all" ? listingFilter : "",
                      reservationstart: info.allDay ? at9(start) : `${at9(start).slice(0, 11)}${pad(start.getHours())}:${pad(start.getMinutes())}`,
                      reservationsend: info.allDay ? at9(end) : `${at9(end).slice(0, 11)}${pad(end.getHours())}:${pad(end.getMinutes())}`,
                    },
                  },
                });
              }}
              dayMaxEvents={4}
              displayEventTime={false}
              height="auto"
              eventDisplay="block"
            />
          </CalendarRoot>
        )}

        {isPhone && !isLoading && (
          <SoftBox px={2} pb={2}>
            <SoftTypography variant="h6" mb={1}>
              {t("Next 30 days")}
            </SoftTypography>
            {agenda.length === 0 && (
              <SoftTypography variant="caption" color="text">
                {t("No bookings in the next 30 days")}
              </SoftTypography>
            )}
            {agenda.map((e) => (
              <SoftBox
                key={e.id}
                display="flex"
                gap={1.5}
                py={1}
                sx={{ borderTop: "1px solid #f0f2f5", cursor: "pointer" }}
                onClick={() => navigate(`/reservation/detail-reservation/${e.id}`)}
              >
                <SoftBox width="4px" borderRadius="sm" flexShrink={0} sx={{ bgcolor: e.backgroundColor }} />
                <SoftBox minWidth={0}>
                  <SoftTypography variant="button" fontWeight="medium" display="block">
                    {e.title}
                  </SoftTypography>
                  <SoftTypography variant="caption" color="text">
                    {fmt(e.start)} → {fmt(e.end)}
                  </SoftTypography>
                </SoftBox>
              </SoftBox>
            ))}
          </SoftBox>
        )}
      </Card>
    </SoftBox>
  );
}
