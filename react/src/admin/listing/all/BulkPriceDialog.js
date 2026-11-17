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
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setScope(selectedIds.length ? "selected" : "all");
      setValue("");
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const targets = scope === "selected" ? listings.filter((l) => selectedIds.includes(l.listingId)) : listings;
  const v = Number(String(value).replace(",", "."));
  const valid = value !== "" && !Number.isNaN(v) && (mode === "set" ? v >= 1 && v <= 1000000 : v >= -90 && v <= 500 && v !== 0);

  const preview = useMemo(
    () =>
      targets.map((l) => {
        const old = Number(l.price) || 0;
        const next = !valid ? old : mode === "set" ? Math.round(v * 100) / 100 : Math.max(1, Math.round(old * (1 + v / 100)));
        return { ...l, old, next };
      }),
    [targets, valid, mode, v]
  );

  const apply = async () => {
    setSaving(true);
    try {
      const res = await HttpService.post("seller-listings/prices", {
        ids: targets.map((l) => Number(l.listingId)),
        mode,
        value: v,
      });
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
        </SoftBox>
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

        {valid && (
          <SoftBox sx={{ maxHeight: 220, overflowY: "auto", border: "1px solid #f0f2f5", borderRadius: "8px" }} px={1.5} py={0.5}>
            {preview.map((l) => (
              <SoftBox key={l.listingId} display="flex" justifyContent="space-between" gap={1} py={0.75} sx={{ borderTop: "1px solid #f8f9fa" }}>
                <SoftTypography variant="caption" noWrap title={l.title} sx={{ minWidth: 0 }}>
                  {l.title}
                </SoftTypography>
                <SoftTypography variant="caption" fontWeight="bold" sx={{ flexShrink: 0 }}>
                  <span style={{ color: "#8392ab", textDecoration: "line-through" }}>{formatMAD(l.old, i18n.language)}</span>
                  {" → "}
                  {formatMAD(l.next, i18n.language)}
                </SoftTypography>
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
