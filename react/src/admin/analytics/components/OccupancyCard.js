/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import Card from "@mui/material/Card";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

import CrudService from "services/cruds-service";
import { formatMAD } from "admin/listing/all/product-price-sample";

// "Occupancy by vehicle" on Analytics: for each listing, the share of days booked over the last
// or next 30 days, and the revenue of those days (each booking's total spread over its days).
// Shows which vehicles earn and which sit idle. Computed from the bookings and listings the
// dashboard already loads.

const IGNORED = ["canceled", "cancelled", "rejected"];
const WINDOW_DAYS = 30;

const pct = (n) => `${Math.round(n * 100)}%`;
const barColor = (r) => (r >= 0.6 ? "#16a34a" : r >= 0.25 ? "#0ea5e9" : r > 0 ? "#f59e0b" : "#dc2626");

// Total length (ms) of a set of intervals, overlaps counted once
function mergedLength(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  let total = 0;
  let cur = null;
  sorted.forEach(([s, e]) => {
    if (!cur || s > cur[1]) {
      if (cur) total += cur[1] - cur[0];
      cur = [s, e];
    } else if (e > cur[1]) cur[1] = e;
  });
  if (cur) total += cur[1] - cur[0];
  return total;
}

export default function OccupancyCard() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [when, setWhen] = useState("past"); // "past" = last 30 days, "next" = next 30 days

  const { data: listingsData } = useQuery({ queryKey: ["listings"], queryFn: () => CrudService.getListings() });
  const { data: bookingsData } = useQuery({ queryKey: ["reservations"], queryFn: () => CrudService.getReservations() });

  const result = useMemo(() => {
    if (!listingsData?.data || !bookingsData?.data) return null;
    const now = new Date();
    const day = 864e5;
    const from = when === "past" ? now.getTime() - WINDOW_DAYS * day : now.getTime();
    const to = when === "past" ? now.getTime() : now.getTime() + WINDOW_DAYS * day;
    const windowMs = to - from;

    const byListing = new Map();
    bookingsData.data.forEach((r) => {
      const a = r.attributes || {};
      if (IGNORED.includes(a.status) || !a.reservationstart || !a.reservationsend || !a.listing_id) return;
      const s = new Date(a.reservationstart).getTime();
      const e = new Date(a.reservationsend).getTime();
      if (!(e > s)) return;
      const cs = Math.max(s, from);
      const ce = Math.min(e, to);
      if (ce <= cs) return;
      const entry = byListing.get(String(a.listing_id)) || { intervals: [], revenue: 0, bookings: 0 };
      entry.intervals.push([cs, ce]);
      entry.revenue += (Number(a.total) || 0) * ((ce - cs) / (e - s)); // the share of the total in the window
      entry.bookings += 1;
      byListing.set(String(a.listing_id), entry);
    });

    const rows = listingsData.data
      .filter((l) => !["inactive", "archived", "draft"].includes(l.attributes?.status))
      .map((l) => {
        const entry = byListing.get(String(l.id));
        const bookedMs = entry ? Math.min(windowMs, mergedLength(entry.intervals)) : 0;
        return {
          id: l.id,
          title: l.attributes?.title || `#${l.id}`,
          rate: bookedMs / windowMs,
          days: Math.round((bookedMs / day) * 10) / 10,
          revenue: entry?.revenue || 0,
          bookings: entry?.bookings || 0,
        };
      })
      .sort((x, y) => y.rate - x.rate || y.revenue - x.revenue);

    const avg = rows.length ? rows.reduce((s, r) => s + r.rate, 0) / rows.length : 0;
    const revenue = rows.reduce((s, r) => s + r.revenue, 0);
    const idle = rows.filter((r) => r.rate === 0).length;
    return { rows, avg, revenue, idle };
  }, [listingsData, bookingsData, when]);

  if (!result || !result.rows.length) return null;

  const tab = (key, label) => (
    <button
      type="button"
      onClick={() => setWhen(key)}
      style={{
        border: "1px solid #d2d6da",
        borderRadius: 8,
        padding: "4px 10px",
        fontSize: 12,
        fontWeight: 600,
        cursor: "pointer",
        background: when === key ? "#17c1e8" : "#fff",
        color: when === key ? "#fff" : "#344767",
      }}
    >
      {label}
    </button>
  );

  return (
    <Card sx={{ p: 3 }}>
      <SoftBox display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1} mb={1.5}>
        <SoftBox>
          <SoftTypography variant="h6" fontWeight="bold">
            {t("Occupancy by vehicle")}
          </SoftTypography>
          <SoftTypography variant="caption" color="text">
            {t("Share of days booked, and the revenue of those days.")}
          </SoftTypography>
        </SoftBox>
        <SoftBox display="flex" gap={0.75}>
          {tab("past", t("Last 30 days"))}
          {tab("next", t("Next 30 days"))}
        </SoftBox>
      </SoftBox>

      <SoftBox display="flex" flexWrap="wrap" gap={3} mb={2}>
        <SoftBox>
          <SoftTypography variant="h4" fontWeight="bold">
            {pct(result.avg)}
          </SoftTypography>
          <SoftTypography variant="caption" color="text">
            {t("Average occupancy")}
          </SoftTypography>
        </SoftBox>
        <SoftBox>
          <SoftTypography variant="h4" fontWeight="bold">
            {formatMAD(Math.round(result.revenue), i18n.language)}
          </SoftTypography>
          <SoftTypography variant="caption" color="text">
            {when === "past" ? t("Revenue, last 30 days") : t("Already booked, next 30 days")}
          </SoftTypography>
        </SoftBox>
        {result.idle > 0 && (
          <SoftBox>
            <SoftTypography variant="h4" fontWeight="bold" sx={{ color: "#dc2626" }}>
              {result.idle}
            </SoftTypography>
            <SoftTypography variant="caption" color="text">
              {t("Not booked at all")}
            </SoftTypography>
          </SoftBox>
        )}
      </SoftBox>

      {result.rows.map((r) => (
        <SoftBox
          key={r.id}
          py={1}
          sx={{ borderTop: "1px solid #f0f2f5", cursor: "pointer" }}
          onClick={() => navigate(`/listing/edit-listing/${r.id}`)}
          title={t("Edit listing")}
        >
          <SoftBox display="flex" justifyContent="space-between" gap={1} mb={0.5}>
            <SoftTypography variant="button" fontWeight="medium" noWrap sx={{ minWidth: 0 }}>
              {r.title}
            </SoftTypography>
            <SoftTypography variant="button" fontWeight="bold" sx={{ flexShrink: 0 }}>
              {pct(r.rate)}
            </SoftTypography>
          </SoftBox>
          <SoftBox height="6px" borderRadius="lg" sx={{ bgcolor: "#f0f2f5", overflow: "hidden" }}>
            <SoftBox height="100%" sx={{ width: `${Math.max(r.rate * 100, r.rate > 0 ? 2 : 0)}%`, bgcolor: barColor(r.rate) }} />
          </SoftBox>
          <SoftTypography variant="caption" color="text">
            {r.rate === 0
              ? when === "past"
                ? t("No bookings in the last 30 days. Try a lower price, better photos, or share it.")
                : t("Nothing booked yet for the next 30 days.")
              : t(r.bookings === 1 ? "{{days}} days booked · 1 booking · {{amount}}" : "{{days}} days booked · {{count}} bookings · {{amount}}", {
                  days: r.days.toLocaleString(i18n.language === "fr" ? "fr-FR" : "en-GB"),
                  count: r.bookings,
                  amount: formatMAD(Math.round(r.revenue), i18n.language),
                })}
          </SoftTypography>
        </SoftBox>
      ))}
    </Card>
  );
}
