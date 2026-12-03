/* eslint-disable react/prop-types */
import { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import Card from "@mui/material/Card";
import Checkbox from "@mui/material/Checkbox";
import Grid from "@mui/material/Grid";
import CircularProgress from "@mui/material/CircularProgress";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";
import SoftButton from "components/SoftButton";

import { useTranslation } from "react-i18next";

import CrudService from "services/cruds-service";
import AuthService from "services/auth-service";
import { AuthContext } from "context";
import showFirstError from "utils/show-first-error";

const imagePath = process.env.REACT_APP_IMAGE_PATH || "";
const curved6 = `${imagePath}/curved-images/curved9.jpg`;
export { curved6 };

// "Become a seller": a customer account upgrades to seller (PATCH becomeseller/{id}). Before:
// the phone came pre-filled with a real number (+212673044836) when the profile had none; phone
// numbers are unique, so after one customer kept it, every next one was refused. The form also
// required street, city and zip (optional on the server), the terms link went nowhere, any error
// said "unable to upgrade", and the texts ("Merchant Fleet Operator") were English only.

function Field({ id, label, hint, error, children }) {
  return (
    <SoftBox mb={2}>
      <SoftTypography component="label" htmlFor={id} variant="caption" fontWeight="bold" display="block" mb={0.75} ml={0.25}>
        {label}
      </SoftTypography>
      {children}
      {(error || hint) && (
        <SoftTypography variant="caption" color={error ? "error" : "text"} display="block" mt={0.5}>
          {error || hint}
        </SoftTypography>
      )}
    </SoftBox>
  );
}

function BecomeSeller() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inputs, setInputs] = useState({ firstName: "", lastName: "", email: "", phone: "", city: "", agree: false });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  // Pre-fill from the customer's profile (and nothing invented when a field is empty)
  useEffect(() => {
    (async () => {
      try {
        const response = await AuthService.getProfile();
        const id = response?.data?.id || response?.id || null;
        const a = response?.data?.attributes || response?.data || {};
        if (id) setUserId(id);
        setInputs((prev) => ({
          ...prev,
          firstName: a.first_name || a.name?.split(" ")[0] || "",
          lastName: a.last_name || a.name?.split(" ").slice(1).join(" ") || "",
          email: a.email || "",
          phone: a.phone_number || a.phone || "",
          city: a.city || "",
        }));
      } catch (err) {
        setServerError(t("Your profile could not be loaded. Please refresh the page."));
      } finally {
        setLoading(false);
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const changeHandler = (e) => {
    const { name, value, type, checked } = e.target;
    setInputs((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const found = {};
    if (inputs.firstName.trim().length < 2) found.firstName = t("Enter your first name.");
    if (inputs.lastName.trim().length < 2) found.lastName = t("Enter your last name.");
    const digits = inputs.phone.replace(/\D/g, "");
    if (!/^\+?[0-9\s\-().]+$/.test(inputs.phone.trim()) || digits.length < 9 || digits.length > 15) {
      found.phone = t("Enter a phone number, e.g. +212 6 12 34 56 78.");
    }
    if (!inputs.agree) found.agree = t("Please accept the terms to continue.");
    setErrors(found);
    if (Object.keys(found).length) {
      showFirstError(e.currentTarget);
      return;
    }

    let phone = inputs.phone.replace(/[^+0-9]/g, "");
    if (phone.startsWith("00")) phone = `+${phone.slice(2)}`;
    else if (/^0\d{9}$/.test(phone)) phone = `+212${phone.slice(1)}`;

    setIsSubmitting(true);
    try {
      await CrudService.becomeSeller(
        {
          name: `${inputs.firstName.trim()} ${inputs.lastName.trim()}`,
          first_name: inputs.firstName.trim(),
          last_name: inputs.lastName.trim(),
          email: inputs.email.trim(),
          phone_number: phone,
          city: inputs.city.trim(),
          country: "Morocco",
        },
        userId
      );
      if (authContext.setIsAuthenticated) authContext.setIsAuthenticated(true);
      navigate("/dashboard");
    } catch (err) {
      setIsSubmitting(false);
      const fe = err?.errors || {};
      if (fe.phone_number || fe.raw_phone) {
        setErrors((prev) => ({ ...prev, phone: t([].concat(fe.phone_number || fe.raw_phone)[0]) }));
      } else if (fe.email) {
        setServerError(t([].concat(fe.email)[0]));
      } else {
        setServerError(err?.message ? t(err.message) : t("Your account could not be upgraded. Please try again."));
      }
    }
  };

  if (loading) {
    return (
      <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress color="info" />
      </SoftBox>
    );
  }

  return (
    <Grid item xs={11} sm={9} md={7} lg={6} xl={5} sx={{ m: 3, mx: "auto" }}>
      <Card sx={{ boxShadow: 3 }}>
        <SoftBox p={{ xs: 2.5, sm: 3.5 }}>
          <SoftBox mb={3} textAlign="center">
            <SoftTypography variant="h4" color="dark" fontWeight="bold">
              {t("Become a seller on rents.ma")}
            </SoftTypography>
            <SoftTypography variant="button" color="text" fontWeight="regular" display="block">
              {t("We filled in what we know from your account. Check it, then open your seller space.")}
            </SoftTypography>
          </SoftBox>

          <SoftBox component="form" role="form" onSubmit={submitHandler} noValidate>
            <Grid container columnSpacing={2}>
              <Grid item xs={12} sm={6}>
                <Field id="bs-first" label={t("First Name")} error={errors.firstName}>
                  <SoftInput id="bs-first" name="firstName" autoComplete="given-name" value={inputs.firstName} onChange={changeHandler} error={Boolean(errors.firstName)} fullWidth />
                </Field>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Field id="bs-last" label={t("Last Name")} error={errors.lastName}>
                  <SoftInput id="bs-last" name="lastName" autoComplete="family-name" value={inputs.lastName} onChange={changeHandler} error={Boolean(errors.lastName)} fullWidth />
                </Field>
              </Grid>
            </Grid>

            <Field id="bs-email" label={t("Email Address")} hint={t("Your sign-in email. You can change it later in Account settings.")}>
              <SoftInput id="bs-email" type="email" name="email" value={inputs.email} disabled fullWidth />
            </Field>

            <Field id="bs-phone" label={t("Phone (WhatsApp)")} hint={!errors.phone ? t("Customers and rents.ma use it to reach you about bookings.") : ""} error={errors.phone}>
              <SoftInput id="bs-phone" type="tel" name="phone" autoComplete="tel" inputMode="tel" value={inputs.phone} onChange={changeHandler} error={Boolean(errors.phone)} placeholder="+212 6 12 34 56 78" fullWidth />
            </Field>

            <Field id="bs-city" label={`${t("City")} (${t("optional")})`}>
              <SoftInput id="bs-city" name="city" autoComplete="address-level2" value={inputs.city} onChange={changeHandler} placeholder="Taghazout" fullWidth />
            </Field>

            <SoftBox display="flex" alignItems="flex-start" ml={-1} mt={1}>
              <Checkbox id="agree" name="agree" checked={inputs.agree} onChange={changeHandler} />
              <SoftTypography component="label" htmlFor="agree" variant="button" color="text" fontWeight="regular" sx={{ cursor: "pointer", userSelect: "none", pt: 0.9 }}>
                {t("I accept the")}{" "}
                <a href={i18n.language === "fr" ? "https://rents.ma/fr/terms-of-service" : "https://rents.ma/terms-of-service"} target="_blank" rel="noopener noreferrer" style={{ color: "#17c1e8", fontWeight: 600 }}>
                  {t("terms of service")}
                </a>{" "}
                {t("and the")}{" "}
                <a href={i18n.language === "fr" ? "https://rents.ma/fr/privacy-policy" : "https://rents.ma/privacy-policy"} target="_blank" rel="noopener noreferrer" style={{ color: "#17c1e8", fontWeight: 600 }}>
                  {t("privacy policy")}
                </a>
                .
              </SoftTypography>
            </SoftBox>
            {errors.agree && (
              <SoftTypography variant="caption" color="error" display="block" ml={0.25}>
                {errors.agree}
              </SoftTypography>
            )}

            {serverError && (
              <SoftBox mt={2} p={1.25} borderRadius="md" sx={{ bgcolor: "#fef2f2", border: "1px solid #fecaca" }}>
                <SoftTypography variant="caption" color="error" fontWeight="medium">
                  {serverError}
                </SoftTypography>
              </SoftBox>
            )}

            <SoftButton variant="gradient" color="info" fullWidth type="submit" disabled={isSubmitting || !userId} sx={{ py: 1.75, mt: 2.5 }}>
              {isSubmitting ? t("Opening your seller space...") : t("Become a seller")}
            </SoftButton>
          </SoftBox>
        </SoftBox>
      </Card>
    </Grid>
  );
}

export default BecomeSeller;
