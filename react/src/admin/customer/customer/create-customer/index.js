/* eslint-disable react/prop-types */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";

import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";
import FormField from "admin/components/FormField";

import { toast } from "components/snackbar";
import showFirstError from "utils/show-first-error";
import HttpService from "services/http.service";

// "New Customer": add a customer to the seller's list (POST seller-customers).
// The old form sent a name and a description to a route that always answered 400, and on
// success went to "/customer", which is not a page.

function CreateCustomer() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({ first_name: "", last_name: "", phone: "", email: "", nationality: "", city: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const formEl = e.currentTarget; // (null after the await)
    setSaving(true);
    setMessage(null);
    try {
      const payload = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ""));
      const res = await HttpService.post("seller-customers", payload);
      toast.success(res?.data?.attributes?.existed ? t("This customer was already in your list: details updated") : t("Customer added"));
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      navigate(`/customer/detail-customer/${res?.data?.id}`);
    } catch (err) {
      if (err?.errors) {
        setErrors(Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, [].concat(v)[0]])));
      }
      const text = err?.message ? t(err.message) : t("The customer could not be added. Please try again.");
      setMessage(text);
      // The message is above the form, out of view on a phone: bring the problem into view.
      if (err?.errors) showFirstError(formEl, { message: text });
      else toast.error(text);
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
    <SoftBox py={3} component="form" onSubmit={submit} noValidate>
      <Card>
        <SoftBox p={3}>
          <SoftTypography variant="h5">{t("New customer")}</SoftTypography>
          <SoftTypography variant="button" color="text" fontWeight="regular">
            {t("Add a customer to your list, for example someone you rent to regularly.")}
          </SoftTypography>

          {message && (
            <SoftTypography variant="button" color="error" display="block" mt={2} data-form-message>
              {message}
            </SoftTypography>
          )}

          <Grid container spacing={2} mt={1}>
            <Grid item xs={12} sm={6}>
              <FormField label={t("First Name")} value={form.first_name} onChange={set("first_name")} />
              {err("first_name")}
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField label={t("Last Name")} value={form.last_name} onChange={set("last_name")} />
              {err("last_name")}
            </Grid>
            <Grid item xs={12} sm={6}>
              {/* an email or a phone is enough (walk-in customers often have no email) */}
              <FormField label={t("Email")} required={false} type="email" value={form.email} onChange={set("email")} />
              {err("email")}
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField label={t("Phone Number")} required={false} type="tel" placeholder="+212 6 12 34 56 78" value={form.phone} onChange={set("phone")} />
              {err("phone")}
            </Grid>
            <Grid item xs={12}>
              <SoftTypography variant="caption" color="text" display="block" mt={-1}>
                {t("Enter an email or a phone number (or both).")}
              </SoftTypography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField label={t("Nationality")} required={false} value={form.nationality} onChange={set("nationality")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField label={t("City")} required={false} value={form.city} onChange={set("city")} />
            </Grid>
          </Grid>

          <SoftBox display="flex" justifyContent="flex-end" gap={1.5} mt={3}>
            <SoftButton variant="outlined" color="dark" onClick={() => navigate(-1)} disabled={saving}>
              {t("Back")}
            </SoftButton>
            <SoftButton variant="gradient" color="info" type="submit" disabled={saving}>
              {saving ? t("Please wait...") : t("Add customer")}
            </SoftButton>
          </SoftBox>
        </SoftBox>
      </Card>
    </SoftBox>
  );
}

export default CreateCustomer;
