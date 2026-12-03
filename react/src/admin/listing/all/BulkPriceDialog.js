/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";

import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";
import { toast } from "components/snackbar";

import HttpService from "services/http.service";
import { formatMAD } from "admin/listing/all/product-price-sample";

// "Change prices": several listings at once (POST seller-listings/prices), either a fixed price
// or a percentage (e.g. +20% for the high season). Applies to the ticked listings, or to all.
// Shows old -> new before saving. Existing bookings keep their totals.
// "Long stays" sets the weekly / monthly prices (per day, from 7 / 30 days) as a discount on each
// listing's normal price, e.g. -15% and -30%; only listings priced per day or night have them.

const LONG_STAY_UNITS = ["day", "night", ""];
const supportsLongStay = (l) => LONG_STAY_UNITS.includes(String(l.per || "").trim().toLowerCase());
const discountOk = (d) => d === "" || (!Number.isNaN(Number(d)) && Number(d) >= 0 && Number(d) <= 90);
const afterDiscount = (price, d) => Math.max(1, Math.round(price * (1 - Number(d) / 100)));

const inputStyle = {
  height: "38px",
  padding: "0 10px",
  border: "1px solid #d2d6da",
  borderRadius: "0.5rem",
  fontSize: "0.875rem",
  width: "100%",
  boxSizing: "border-box",
};

const chip = (active) => ({
  border: "1px solid #d2d6da",
  borderRadius: 8,
  padding: "6px 12px",
  fontSize: 13,
  cursor: "pointer",
  background: active ? "#17c1e8" : "#fff",
  color: active ? "#fff" : "#344767",
  fontWeight: 600,
});

export default function BulkPriceDialog({ open, onClose, listings = [], selectedIds = [] }) {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [scope, setScope] = useState("all");
  const [mode, setMode] = useState("percent");
  const [value, setValue] = useState("");
  const [weeklyOff, setWeeklyOff] = useState("");
  const [monthlyOff, setMonthlyOff] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setScope(selectedIds.length ? "selected" : "all");
      setValue("");
      setWeeklyOff("");
      setMonthlyOff("");
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const longStay = mode === "long_stay";
  const chosen = scope === "selected" ? listings.filter((l) => selectedIds.includes(l.listingId)) : listings;
  // per hour / trip / week listings have no weekly or monthly prices
  const targets = longStay ? chosen.filter(supportsLongStay) : chosen;
  const skippedCount = chosen.length - targets.length;
  const v = Number(String(value).replace(",", "."));
  const valid = longStay
    ? (weeklyOff !== "" || monthlyOff !== "") && discountOk(weeklyOff) && discountOk(monthlyOff)
    : value !== "" && !Number.isNaN(v) && (mode === "set" ? v >= 1 && v <= 1000000 : v >= -90 && v <= 500 && v !== 0);

  // same rule as the server: unchanged when empty, removed at 0, a month never dearer than a week
  const longStayPreview = (l) => {
    const price = Number(l.price) || 0;
    const pick = (d, current) => {
      if (d === "") return current == null || current === "" ? null : Number(current);
      return Number(d) === 0 ? null : afterDiscount(price, d);
    };
    const weekly = pick(weeklyOff, l.weeklyPrice);
    let monthly = pick(monthlyOff, l.monthlyPrice);
    if (weekly != null && monthly != null && monthly > weekly) monthly = weekly;
    return { weekly, monthly };
  };

  const preview = useMemo(
    () =>
      targets.map((l) => {
        if (longStay) return { ...l, ...(valid ? longStayPreview(l) : {}) };
        const old = Number(l.price) || 0;
        const next = !valid ? old : mode === "set" ? Math.round(v * 100) / 100 : Math.max(1, Math.round(old * (1 + v / 100)));
        return { ...l, old, next };
      }),
    [targets, valid, mode, v, weeklyOff, monthlyOff] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const apply = async () => {
    setSaving(true);
    try {
      const ids = targets.map((l) => Number(l.listingId));
      const res = await HttpService.post(
        "seller-listings/prices",
        longStay
          ? {
              ids,
              mode,
              ...(weeklyOff !== "" ? { weekly_discount: Number(weeklyOff) } : {}),
              ...(monthlyOff !== "" ? { monthly_discount: Number(monthlyOff) } : {}),
            }
          : { ids, mode, value: v }
      );
      toast.success(t("Prices updated: {{count}}. rents.ma shows them within a few minutes.", { count: res?.meta?.changed ?? targets.length }));
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      queryClient.invalidateQueries({ queryKey: ["listing-tips"] });
      onClose();
    } catch (e) {
      toast.error(e?.message ? t(e.message) : t("Could not change the prices."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>{t("Change prices")}</DialogTitle>
      <DialogContent>
        <SoftTypography variant="caption" fontWeight="bold" display="block" mb={0.5}>
          {t("Apply to")}
        </SoftTypography>
        <SoftBox display="flex" gap={1} flexWrap="wrap" mb={2}>
          {selectedIds.length > 0 && (
            <button type="button" style={chip(scope === "selected")} onClick={() => setScope("selected")}>
              {t("Selected listings ({{count}})", { count: selectedIds.length })}
            </button>
          )}
          <button type="button" style={chip(scope === "all")} onClick={() => setScope("all")}>
            {t("All listings ({{count}})", { count: listings.length })}
          </button>
        </SoftBox>

        <SoftTypography variant="caption" fontWeight="bold" display="block" mb={0.5}>
          {t("Change")}
        </SoftTypography>
        <SoftBox display="flex" gap={1} flexWrap="wrap" mb={1}>
          <button type="button" style={chip(mode === "percent")} onClick={() => setMode("percent")}>
            {t("By a percentage")}
          </button>
          <button type="button" style={chip(mode === "set")} onClick={() => setMode("set")}>
            {t("Set a price")}
          </button>
          <button type="button" style={chip(longStay)} onClick={() => setMode("long_stay")}>
            {t("Weekly & monthly prices")}
          </button>
        </SoftBox>
        {longStay ? (
          <>
            {[
              [t("Discount from 7 days"), weeklyOff, setWeeklyOff, "15"],
              [t("Discount from 30 days"), monthlyOff, setMonthlyOff, "30"],
            ].map(([label, val, setVal, ph]) => (
              <SoftBox key={label} display="flex" alignItems="center" gap={1} mb={1}>
                <SoftTypography variant="caption" fontWeight="medium" sx={{ width: 150, flexShrink: 0 }}>
                  {label}
                </SoftTypography>
                <input
                  style={inputStyle}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="90"
                  step="any"
                  value={val}
                  onChange={(e) => setVal(e.target.value)}
                  placeholder={ph}
                  aria-label={label}
                />
                <SoftTypography variant="button" fontWeight="bold" sx={{ flexShrink: 0 }}>
                  %
                </SoftTypography>
              </SoftBox>
            ))}
            <SoftTypography variant="caption" color="text" display="block" mb={1.5}>
              {t("Off each listing's daily price, rounded to whole MAD. Leave a box empty to keep that price as it is; 0 removes it.")}
              {skippedCount > 0 && ` ${t("{{count}} listings priced per hour, trip or week are left out.", { count: skippedCount })}`}
            </SoftTypography>
          </>
        ) : (
        <>
        <SoftBox display="flex" alignItems="center" gap={1} mb={0.5}>
          <input
            style={inputStyle}
            type="number"
            inputMode="decimal"
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={mode === "percent" ? "20" : "150"}
            aria-label={mode === "percent" ? t("Percentage") : t("Price per day (MAD)")}
            autoFocus
          />
          <SoftTypography variant="button" fontWeight="bold" sx={{ flexShrink: 0 }}>
            {mode === "percent" ? "%" : "MAD"}
          </SoftTypography>
        </SoftBox>
        <SoftTypography variant="caption" color="text" display="block" mb={1.5}>
          {mode === "percent"
            ? t("Use a minus sign to lower prices, e.g. -10. Rounded to whole MAD.")
            : t("Every chosen listing gets this price.")}
        </SoftTypography>
        </>
        )}

        {valid && (
          <SoftBox sx={{ maxHeight: 220, overflowY: "auto", border: "1px solid #f0f2f5", borderRadius: "8px" }} px={1.5} py={0.5}>
            {preview.map((l) => (
              <SoftBox
                key={l.listingId}
                display="flex"
                flexDirection={longStay ? "column" : "row"}
                justifyContent="space-between"
                gap={longStay ? 0 : 1}
                py={0.75}
                sx={{ borderTop: "1px solid #f8f9fa" }}
              >
                <SoftTypography variant="caption" noWrap title={l.title} sx={{ minWidth: 0 }}>
                  {l.title}
                </SoftTypography>
                {longStay ? (
                  <SoftTypography variant="caption" fontWeight="bold" sx={{ flexShrink: 0 }}>
                    {`${t("7+ days")} ${l.weekly != null ? `${formatMAD(l.weekly, i18n.language)}${t("/day")}` : "–"} · ${t("30+ days")} ${
                      l.monthly != null ? `${formatMAD(l.monthly, i18n.language)}${t("/day")}` : "–"
                    }`}
                  </SoftTypography>
                ) : (
                <SoftTypography variant="caption" fontWeight="bold" sx={{ flexShrink: 0 }}>
                  <span style={{ color: "#8392ab", textDecoration: "line-through" }}>{formatMAD(l.old, i18n.language)}</span>
                  {" → "}
                  {formatMAD(l.next, i18n.language)}
                </SoftTypography>
                )}
              </SoftBox>
            ))}
          </SoftBox>
        )}
        <SoftTypography variant="caption" color="text" display="block" mt={1}>
          {t("Existing bookings keep their price.")}
        </SoftTypography>
      </DialogContent>
      <DialogActions>
        <SoftButton variant="text" color="secondary" onClick={onClose} disabled={saving}>
          {t("Cancel")}
        </SoftButton>
        <SoftButton variant="gradient" color="info" onClick={apply} disabled={!valid || saving || !targets.length}>
          {t("Apply to {{count}}", { count: targets.length })}
        </SoftButton>
      </DialogActions>
    </Dialog>
  );
}
