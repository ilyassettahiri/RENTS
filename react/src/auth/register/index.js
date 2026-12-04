/* eslint-disable react/prop-types */
import { useContext, useState } from "react";
import { Link } from "react-router-dom";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";
import SoftButton from "components/SoftButton";

import { useTranslation } from "react-i18next";
import LangSwitch from "auth/components/LangSwitch";

import { AuthContext } from "context";
import AuthService from "services/auth-service";
import showFirstError from "utils/show-first-error";

const imagePath = process.env.REACT_APP_IMAGE_PATH || "";
const curved6 = `${imagePath}/curved-images/curved9.jpg`;
export { curved6 };

// Seller signup. Before: 12 fields (gender, age, street address, city, zip... only the name,
// email and password are required by the server), the phone field came pre-filled with a real
// number (+212673044836) that new sellers could keep by mistake, any error said "email taken",
// texts were English only, and the Facebook / Apple / Google buttons did nothing.
// Address and other details can be added later in Account settings and the store setup.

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

function Register() {
  const { t, i18n } = useTranslation();
  const authContext = useContext(AuthContext);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [inputs, setInputs] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "", confirmPass: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const changeHandler = (e) => {
    const { name, value } = e.target;
    setInputs((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  const validate = () => {
    const e = {};
    if (inputs.firstName.trim().length < 2) e.firstName = t("Enter your first name.");
    if (inputs.lastName.trim().length < 2) e.lastName = t("Enter your last name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputs.email.trim())) e.email = t("Enter a valid email address.");
    const digits = inputs.phone.replace(/\D/g, "");
    if (!/^\+?[0-9\s\-().]+$/.test(inputs.phone.trim()) || digits.length < 9 || digits.length > 15) {
      e.phone = t("Enter a phone number, e.g. +212 6 12 34 56 78.");
    }
    if (inputs.password.length < 8) e.password = t("Use at least 8 characters.");
    if (inputs.confirmPass !== inputs.password) e.confirmPass = t("The two passwords are different.");
    return e;
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      showFirstError(form);
      return;
    }

    // Moroccan local number 06... -> +2126...
    let phone = inputs.phone.replace(/[^+0-9]/g, "");
    if (phone.startsWith("00")) phone = `+${phone.slice(2)}`;
    else if (/^0\d{9}$/.test(phone)) phone = `+212${phone.slice(1)}`;

    const firstName = inputs.firstName.trim();
    const lastName = inputs.lastName.trim();
    setIsSubmitting(true);
    try {
      const response = await AuthService.register({
        name: `${firstName} ${lastName}`,
        first_name: firstName,
        last_name: lastName,
        email: inputs.email.trim(),
        phone_number: phone,
        country: "Morocco",
        password: inputs.password,
        password_confirmation: inputs.confirmPass,
        locale: i18n.language?.startsWith("fr") ? "fr" : "en", // emails in the language of the portal
      });
      authContext.login(response.access_token);
    } catch (err) {
      setIsSubmitting(false);
      const fieldErrors = err?.errors || {};
      if (fieldErrors.email) {
        setErrors((prev) => ({ ...prev, email: t("An account already exists with this email. Sign in instead, or reset your password.") }));
        showFirstError(form, { message: null });
      } else if (fieldErrors.password) {
        setErrors((prev) => ({ ...prev, password: t([].concat(fieldErrors.password)[0]) }));
        showFirstError(form, { message: null });
      } else {
        setServerError(err?.message ? t(err.message) : t("The account could not be created. Please try again."));
      }
    }
  };

  const eye = (
    <SoftBox
      component="button"
      type="button"
      onClick={() => setShowPassword((v) => !v)}
      aria-label={showPassword ? t("Hide password") : t("Show password")}
      sx={{ border: 0, background: "none", p: 0, cursor: "pointer", color: "#8392ab", display: "flex" }}
    >
      <Icon fontSize="small">{showPassword ? "visibility_off" : "visibility"}</Icon>
    </SoftBox>
  );

  return (
    <Grid item xs={11} sm={9} md={7} lg={6} xl={5} sx={{ m: 3, mx: "auto" }}>
      <Card sx={{ boxShadow: 3 }}>
        <SoftBox p={{ xs: 2.5, sm: 3.5 }}>
          <SoftBox mb={3} textAlign="center">
            <SoftTypography variant="h4" color="dark" fontWeight="bold">
              {t("Create your seller account")}
            </SoftTypography>
            <SoftTypography variant="button" color="text" fontWeight="regular" display="block">
              {t("Rent out your vehicles and activities on rents.ma.")}
            </SoftTypography>
          </SoftBox>

          {/* Who can join, before signing up: individuals signed up and were only refused at the
              document check. Price and free month are on the partners page (set in admin). */}
          <SoftBox
            mb={2.5}
            p={1.5}
            borderRadius="lg"
            sx={{ bgcolor: "rgba(23, 193, 232, 0.07)", border: "1px solid rgba(23, 193, 232, 0.25)" }}
          >
            {[t("Registered companies only (SARL, SARL AU, SA…)"), t("Your store goes live once our team has checked your company documents")].map((line) => (
              <SoftBox key={line} display="flex" alignItems="flex-start" gap={1} mb={0.5}>
                <Icon sx={{ color: "#17c1e8", fontSize: "18px !important", mt: "2px" }}>verified</Icon>
                <SoftTypography variant="caption" color="dark" fontWeight="medium" lineHeight={1.5}>
                  {line}
                </SoftTypography>
              </SoftBox>
            ))}
            <SoftTypography
              component="a"
              href={i18n.language === "fr" ? "https://rents.ma/fr/partners" : "https://rents.ma/partners"}
              target="_blank"
              rel="noopener noreferrer"
              variant="caption"
              color="info"
              fontWeight="bold"
              sx={{ display: "inline-block", mt: 0.5, ml: "26px" }}
            >
              {t("Pricing and how it works")} →
            </SoftTypography>
          </SoftBox>

          <SoftBox component="form" role="form" onSubmit={submitHandler} noValidate>
            <Grid container columnSpacing={2}>
              <Grid item xs={12} sm={6}>
                <Field id="reg-first" label={t("First Name")} error={errors.firstName}>
                  <SoftInput id="reg-first" name="firstName" autoComplete="given-name" value={inputs.firstName} onChange={changeHandler} error={Boolean(errors.firstName)} placeholder="Youssef" fullWidth />
                </Field>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Field id="reg-last" label={t("Last Name")} error={errors.lastName}>
                  <SoftInput id="reg-last" name="lastName" autoComplete="family-name" value={inputs.lastName} onChange={changeHandler} error={Boolean(errors.lastName)} placeholder="Benali" fullWidth />
                </Field>
              </Grid>
            </Grid>

            <Field id="reg-email" label={t("Email Address")} error={errors.email}>
              <SoftInput id="reg-email" type="email" name="email" autoComplete="email" inputMode="email" value={inputs.email} onChange={changeHandler} error={Boolean(errors.email)} placeholder="you@example.com" fullWidth />
            </Field>

            <Field id="reg-phone" label={t("Phone (WhatsApp)")} hint={!errors.phone ? t("Customers and rents.ma use it to reach you about bookings.") : ""} error={errors.phone}>
              <SoftInput id="reg-phone" type="tel" name="phone" autoComplete="tel" inputMode="tel" value={inputs.phone} onChange={changeHandler} error={Boolean(errors.phone)} placeholder="+212 6 12 34 56 78" fullWidth />
            </Field>

            <Grid container columnSpacing={2}>
              <Grid item xs={12} sm={6}>
                <Field id="reg-pass" label={t("Password")} hint={!errors.password ? t("At least 8 characters.") : ""} error={errors.password}>
                  <SoftInput
                    id="reg-pass"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="new-password"
                    value={inputs.password}
                    onChange={changeHandler}
                    error={Boolean(errors.password)}
                    fullWidth
                    icon={{ direction: "right", component: eye }}
                  />
                </Field>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Field id="reg-confirm" label={t("Confirm Password")} error={errors.confirmPass}>
                  <SoftInput
                    id="reg-confirm"
                    type={showPassword ? "text" : "password"}
                    name="confirmPass"
                    autoComplete="new-password"
                    value={inputs.confirmPass}
                    onChange={changeHandler}
                    error={Boolean(errors.confirmPass)}
                    fullWidth
                  />
                </Field>
              </Grid>
            </Grid>

            {serverError && (
              <SoftBox mb={2} p={1.25} borderRadius="md" sx={{ bgcolor: "#fef2f2", border: "1px solid #fecaca" }}>
                <SoftTypography variant="caption" color="error" fontWeight="medium">
                  {serverError}
                </SoftTypography>
              </SoftBox>
            )}

            <SoftButton variant="gradient" color="info" fullWidth type="submit" disabled={isSubmitting} sx={{ py: 1.75, mt: 1 }}>
              {isSubmitting ? t("Creating your account...") : t("Create my seller account")}
            </SoftButton>

            <SoftTypography variant="caption" color="text" display="block" textAlign="center" mt={1.5}>
              {t("By creating an account, you accept the")}{" "}
              <a href={i18n.language === "fr" ? "https://rents.ma/fr/terms-of-service" : "https://rents.ma/terms-of-service"} target="_blank" rel="noopener noreferrer" style={{ color: "#17c1e8", fontWeight: 600 }}>
                {t("terms of service")}
              </a>
              {/* Rental companies: the partner terms apply too (they are accepted again in the portal) */}
              {t(", the")}{" "}
              <a href={i18n.language === "fr" ? "https://rents.ma/fr/partners/terms" : "https://rents.ma/partners/terms"} target="_blank" rel="noopener noreferrer" style={{ color: "#17c1e8", fontWeight: 600 }}>
                {t("partner terms")}
              </a>{" "}
              {t("and the")}{" "}
              <a href={i18n.language === "fr" ? "https://rents.ma/fr/privacy-policy" : "https://rents.ma/privacy-policy"} target="_blank" rel="noopener noreferrer" style={{ color: "#17c1e8", fontWeight: 600 }}>
                {t("privacy policy")}
              </a>
              .
            </SoftTypography>
          </SoftBox>

          <SoftBox mt={3} pt={2.5} textAlign="center" sx={{ borderTop: "1px solid #f0f2f5" }}>
            <SoftTypography variant="button" color="text" fontWeight="regular">
              {t("Already have an account?")}{" "}
              <SoftTypography component={Link} to="/auth/login" variant="button" color="info" fontWeight="bold">
                {t("Sign in")}
              </SoftTypography>
            </SoftTypography>
          </SoftBox>
        </SoftBox>
      </Card>
      <SoftBox mt={2} textAlign="center">
        <SoftTypography component="a" href={i18n.language?.startsWith("fr") ? "https://rents.ma/fr" : "https://rents.ma"} variant="caption" color="text">
          ← {t("Back to rents.ma")}
        </SoftTypography>
        <LangSwitch />
      </SoftBox>
    </Grid>
  );
}

export default Register;
