/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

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

// Edit a customer of the seller's list (PATCH seller-customers/{id}). Replaces a leftover
// "Shipping Address" dialog that saved nothing.

export default function EditCustomerDialog({ open, onClose, customerId, attributes = {}, onSaved }) {
  const { t } = useTranslation();
  const initial = () => ({
    first_name: attributes.first_name || "",
    last_name: attributes.last_name || "",
    email: attributes.email || "",
    phone: attributes.phone || "",
    nationality: attributes.nationality || "",
    city: attributes.city || "",
  });
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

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
      await HttpService.patch(`seller-customers/${customerId}`, form);
      toast.success(t("Customer updated"));
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      if (err?.errors) {
        setErrors(Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, [].concat(v)[0]])));
      }
      setMessage(err?.message ? t(err.message) : t("The customer could not be updated. Please try again."));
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
      <DialogTitle>{t("Edit customer")}</DialogTitle>
      <DialogContent>
        {message && (
          <SoftTypography variant="button" color="error" display="block" mb={2}>
            {message}
          </SoftTypography>
        )}
        <Grid container spacing={2} mt={0}>
          <Grid item xs={12} sm={6}>
            <FormField label={t("First Name")} value={form.first_name} onChange={set("first_name")} />
            {err("first_name")}
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField label={t("Last Name")} value={form.last_name} onChange={set("last_name")} />
            {err("last_name")}
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField label={t("Email")} required={false} type="email" value={form.email} onChange={set("email")} />
            {err("email")}
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField label={t("Phone Number")} required={false} type="tel" value={form.phone} onChange={set("phone")} />
            {err("phone")}
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField label={t("Nationality")} required={false} value={form.nationality} onChange={set("nationality")} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField label={t("City")} required={false} value={form.city} onChange={set("city")} />
          </Grid>
        </Grid>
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
