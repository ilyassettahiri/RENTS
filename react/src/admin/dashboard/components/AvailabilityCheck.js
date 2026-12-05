/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import Card from "@mui/material/Card";

import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";

import CrudService from "services/cruds-service";
import { withBookingTime } from "utils/booking-time";
import { startsOnSite } from "utils/booking-kind";

// "Check availability" on the dashboard: a customer asks "is it free from Friday to Sunday?",
// the seller picks the dates and sees which listings are free (with the price for those
// days) and which are booked (by whom, until when). "Book" opens New reservation with the
// listing and dates filled in. Uses the listings and bookings already loaded elsewhere.
// (The server still checks for overlaps when the booking is saved.)

// Bookings that no longer hold the vehicle
const FREE_STATUSES = ["canceled", "cancelled", "rejected", "completed"];

const pad = (n) => String(n).padStart(2, "0");
// "YYYY-MM-DDTHH:mm" in the browser's time, for <input type="datetime-local">
const toInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const at9 = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(9, 0, 0, 0);
  return d;
};

const inputStyle = {
  height: "38px",
  padding: "0 10px",
  border: "1px solid #d2d6da",
  borderRadius: "0.5rem",
  fontSize: "0.875rem",
  color: "#495057",
  background: "#fff",
  width: "100%",
  boxSizing: "border-box",
};

export default function AvailabilityCheck() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const locale = i18n.language === "fr" ? "fr-FR" : "en-GB";
  const [from, setFrom] = useState(() => toInput(at9(1)));
  const [to, setTo] = useState(() => toInput(at9(2)));
  const [showAll, setShowAll] = useState(false);
  const LIMIT = 6; // rows shown before "Show all" (free first, then booked)

  const { data: listingsData, isLoading: l1 } = useQuery({ queryKey: ["listings"], queryFn: () => CrudService.getListings() });
  const { data: bookingsData, isLoading: l2 } = useQuery({ queryKey: ["reservations"], queryFn: () => CrudService.getReservations() });

  const start = new Date(from);
  const end = new Date(to);
  const valid = !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end > start;
  const days = valid ? Math.max(1, Math.ceil((end - start) / 864e5)) : 0;

  const result = useMemo(() => {
    if (!valid) return { free: [], busy: [] };
    const bookings = (bookingsData?.data || [])
      .map((r) => r.attributes || {})
      .filter((a) => a.listing_id && a.reservationstart && a.reservationsend && !FREE_STATUSES.includes(a.status));
    const free = [];
    const busy = [];
    (listingsData?.data || [])
      .filter((l) => !["inactive", "archived", "draft"].includes(l.attributes?.status))
      .forEach((l) => {
        const a = l.attributes || {};
        const clash = bookings
          .filter((b) => String(b.listing_id) === String(l.id))
          .filter((b) => new Date(b.reservationstart) < end && new Date(b.reservationsend) > start)
          .sort((x, y) => new Date(x.reservationstart) - new Date(y.reservationstart));
        const item = { id: l.id, title: a.title || `#${l.id}`, price: Number(a.price) || 0, clash };
        // Activities, tours, services take several bookings per date: always free
        (clash.length && !startsOnSite(a.category) ? busy : free).push(item);
      });
    free.sort((x, y) => x.title.localeCompare(y.title));
    return { free, busy };
  }, [listingsData, bookingsData, from, to]); // eslint-disable-line react-hooks/exhaustive-deps

  const fmt = (iso) => new Date(iso).toLocaleString(locale, withBookingTime(iso, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
  const loading = l1 || l2;

  return (
    <Card>
      <SoftBox p={2}>
        <SoftTypography variant="h6">{t("Check availability")}</SoftTypography>
        <SoftTypography variant="caption" color="text">
          {t("Which listings are free for these dates?")}
        </SoftTypography>

        <SoftBox display="grid" gridTemplateColumns={{ xs: "1fr", sm: "1fr 1fr" }} gap={1.5} mt={1.5}>
          <label>
            <SoftTypography variant="caption" fontWeight="bold" display="block">
              {t("Pickup")}
            </SoftTypography>
            <input type="datetime-local" style={inputStyle} value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label>
            <SoftTypography variant="caption" fontWeight="bold" display="block">
              {t("Return")}
            </SoftTypography>
            <input type="datetime-local" style={inputStyle} value={to} min={from} onChange={(e) => setTo(e.target.value)} />
          </label>
        </SoftBox>

        {!valid && (
          <SoftTypography variant="caption" color="error" display="block" mt={1}>
            {t("The return must be after the pickup.")}
          </SoftTypography>
        )}

        {valid && !loading && (
          <SoftBox mt={2}>
            <SoftTypography variant="button" fontWeight="bold" display="block" mb={0.5}>
              {t("{{count}} free", { count: result.free.length })} · {t("{{count}} booked", { count: result.busy.length })}
              <SoftTypography component="span" variant="caption" color="text">
                {" "}
                ({days} {days === 1 ? t("day") : t("days")})
              </SoftTypography>
            </SoftTypography>

            {/* Free listings as compact tiles (3 per row on large screens) */}
            <SoftBox display="grid" gridTemplateColumns={{ xs: "1fr", sm: "1fr 1fr", lg: "1fr 1fr 1fr" }} gap={1} mb={1}>
              {(showAll ? result.free : result.free.slice(0, LIMIT)).map((l) => (
                <SoftBox
                  key={l.id}
                  display="flex"
                  alignItems="center"
                  gap={1}
                  px={1.5}
                  py={1}
                  borderRadius="lg"
                  // minWidth 0: as a grid item the row grew to the title's width (619px on a phone),
                  // pushing the Book button off screen instead of cutting the title with "…"
                  minWidth={0}
                  sx={{ border: "1px solid #e9ecef", bgcolor: "#fcfdfd" }}
                >
                  <SoftBox width="8px" height="8px" borderRadius="50%" flexShrink={0} sx={{ bgcolor: "#16a34a" }} />
                  <SoftBox flex={1} minWidth={0}>
                    <SoftTypography variant="button" fontWeight="medium" display="block" noWrap title={l.title}>
                      {l.title}
                    </SoftTypography>
                    {l.price > 0 && (
                      <SoftTypography variant="caption" color="text" display="block" noWrap>
                        {(l.price * days).toLocaleString(locale)} MAD · {l.price.toLocaleString(locale)} × {days}
                      </SoftTypography>
                    )}
                  </SoftBox>
                  <SoftButton
                    size="small"
                    variant="outlined"
                    color="info"
                    sx={{ flexShrink: 0, px: 1.5, minWidth: 0 }}
                    onClick={() =>
                      navigate("/reservation/create-reservation", {
                        state: { booking: { listing_id: String(l.id), reservationstart: from, reservationsend: to } },
                      })
                    }
                  >
                    {t("Book")}
                  </SoftButton>
                </SoftBox>
              ))}
            </SoftBox>

            {(showAll ? result.busy : result.busy.slice(0, Math.max(0, LIMIT - result.free.length))).map((l) => (
              <SoftBox key={l.id} display="flex" alignItems="flex-start" gap={1} py={1} sx={{ borderTop: "1px solid #f0f2f5", opacity: 0.75 }}>
                <SoftBox width="8px" height="8px" borderRadius="50%" flexShrink={0} mt={0.9} sx={{ bgcolor: "#dc2626" }} />
                <SoftBox flex={1} minWidth={0}>
                  <SoftTypography variant="button" fontWeight="medium" display="block" noWrap title={l.title}>
                    {l.title}
                  </SoftTypography>
                  {l.clash.map((b) => (
                    <SoftTypography
                      key={b.id}
                      variant="caption"
                      color="text"
                      display="block"
                      sx={{ cursor: "pointer", textDecoration: "underline dotted" }}
                      onClick={() => navigate(`/reservation/detail-reservation/${b.id}`)}
                    >
                      {t("Booked")}: {b.name || "—"} · {fmt(b.reservationstart)} → {fmt(b.reservationsend)}
                    </SoftTypography>
                  ))}
                </SoftBox>
              </SoftBox>
            ))}

            {result.free.length + result.busy.length > LIMIT && (
              <SoftButton size="small" variant="text" color="info" onClick={() => setShowAll((v) => !v)}>
                {showAll ? t("Show less") : t("Show all ({{count}})", { count: result.free.length + result.busy.length })}
              </SoftButton>
            )}

            {!result.free.length && !result.busy.length && (
              <SoftTypography variant="caption" color="text">
                {t("No active listings yet.")}
              </SoftTypography>
            )}
          </SoftBox>
        )}
      </SoftBox>
    </Card>
  );
}
