/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Grid from "@mui/material/Grid";

import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";
import FormField from "admin/components/FormField";

import { toast } from "components/snackbar";
import HttpService from "services/http.service";
import { startsOnSite } from "utils/booking-kind";

// "Edit reservation": change the dates (e.g. an extension), the price, the amount paid and the
// customer's contact details (PATCH seller-reservations/{id}). It replaces a leftover
// "Shipping Address" dialog that saved nothing. The server re-checks that the new dates are
// free (ignoring this reservation) and sends no email.

// "2026-11-20T10:00:00+00:00" -> "2026-11-20T10:00" (for datetime-local inputs, local time)
function toLocalInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const FINISHED = ["completed", "canceled", "rejected"];

export default function EditReservationDialog({ open, onClose, reservationId, attributes = {} }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const finished = FINISHED.includes(attributes.status);
  // Activities, tours, services: the number of people can be corrected
  const onSite = startsOnSite(attributes.category);

  const initial = () => ({
    reservationstart: toLocalInput(attributes.reservationstart),
    reservationsend: toLocalInput(attributes.reservationsend),
    total: attributes.total ?? "",
    total_paid: attributes.total_paid ?? "",
    first_name: attributes.first_name || "",
    last_name: attributes.last_name || "",
    phone: attributes.phone || "",
    email: attributes.email || "",
    persons: attributes.persons ? String(attributes.persons) : "1",
  });
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  // Fresh values each time the dialog opens
  useEffect(() => {
    if (open) {
      setForm(initial());
      setErrors({});
      setMessage(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const payload = {
        total: Number(form.total) || 0,
        total_paid: Number(form.total_paid) || 0,
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        phone: form.phone,
      };
      if (onSite) payload.persons = Math.min(50, Math.max(1, Number(form.persons) || 1));
      if (!finished) {
        // Send with the time zone: the inputs are in the seller's local time, the server stores
        // UTC. Without it every save moved the booking by the UTC offset (1 hour in Morocco).
        payload.reservationstart = form.reservationstart ? new Date(form.reservationstart).toISOString() : "";
        payload.reservationsend = form.reservationsend ? new Date(form.reservationsend).toISOString() : "";
      }
      await HttpService.patch(`seller-reservations/${reservationId}`, payload);
      toast.success(t("Reservation updated"));
      queryClient.invalidateQueries();
      onClose();
    } catch (err) {
      if (err?.errors) {
        setErrors(Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, [].concat(v)[0]])));
      }
      setMessage(err?.message ? t(err.message) : t("The reservation could not be updated. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  const err = (key) =>
    errors[key] ? (
      <SoftTypography variant="caption" color="error" display="block" mt={0.5}>
        {t(errors[key])}
      </SoftTypography>
    ) : null;

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={saving ? undefined : onClose}>
      <DialogTitle>{t("Edit reservation")}</DialogTitle>
      <DialogContent>
        {message && (
          <SoftTypography variant="button" color="error" display="block" mb={2}>
            {message}
          </SoftTypography>
        )}
        <SoftTypography variant="h6" mb={1}>
          {t("Dates")}
        </SoftTypography>
        {finished && (
          <SoftTypography variant="caption" color="text" display="block" mb={1}>
            {t("The dates of a finished or canceled reservation can no longer be changed.")}
          </SoftTypography>
        )}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <FormField label={t("Start")} type="datetime-local" value={form.reservationstart} onChange={set("reservationstart")} disabled={finished} />
            {err("reservationstart")}
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField label={t("End")} type="datetime-local" value={form.reservationsend} onChange={set("reservationsend")} disabled={finished} />
            {err("reservationsend")}
          </Grid>
          {onSite && (
            <Grid item xs={12} sm={6}>
              <FormField label={t("People")} type="number" inputProps={{ min: 1, max: 50 }} value={form.persons} onChange={set("persons")} />
              {err("persons")}
            </Grid>
          )}
        </Grid>

        <SoftTypography variant="h6" mt={3} mb={1}>
          {t("Payment")}
        </SoftTypography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <FormField label={t("Total (MAD)")} type="number" inputProps={{ min: 0 }} value={form.total} onChange={set("total")} />
            {err("total")}
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField label={t("Already paid (MAD)")} required={false} type="number" inputProps={{ min: 0 }} value={form.total_paid} onChange={set("total_paid")} />
            {err("total_paid")}
          </Grid>
        </Grid>

        <SoftTypography variant="h6" mt={3} mb={1}>
          {t("Customer")}
        </SoftTypography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <FormField label={t("First Name")} value={form.first_name} onChange={set("first_name")} />
            {err("first_name")}
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField label={t("Last Name")} value={form.last_name} onChange={set("last_name")} />
            {err("last_name")}
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField label={t("Phone Number")} type="tel" value={form.phone} onChange={set("phone")} />
            {err("phone")}
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField label={t("Email")} required={false} type="email" value={form.email} onChange={set("email")} />
            {err("email")}
          </Grid>
        </Grid>
        <SoftTypography variant="caption" color="text" display="block" mt={2}>
          {t("The customer is not notified of these changes.")}
        </SoftTypography>
      </DialogContent>
      <DialogActions>
        <SoftBox display="flex" gap={1.5} p={1}>
          <SoftButton variant="outlined" color="dark" size="small" onClick={onClose} disabled={saving}>
            {t("Cancel")}
          </SoftButton>
          <SoftButton variant="gradient" color="info" size="small" onClick={save} disabled={saving}>
            {saving ? t("Please wait...") : t("Save changes")}
          </SoftButton>
        </SoftBox>
      </DialogActions>
    </Dialog>
  );
}
