import { useState } from "react";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";
import SoftButton from "components/SoftButton";

import { useTranslation } from 'react-i18next';
import AuthService from "services/auth-service";
import { Link } from "react-router-dom";

function Basic() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  const changeHandler = (e) => {
    setEmail(e.target.value);
    setError("");
  };

  // Sends the reset email for real (the call was commented out: the page said "check your
  // inbox" and nothing was sent). The link opens this dashboard's reset page.
  const submitHandler = async (e) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError(t("Enter a valid email address."));
      return;
    }
    setIsSubmitting(true);
    try {
      await AuthService.forgotPassword({ email: value, redirect_url: `${window.location.origin}/auth/reset-password` });
      setSentTo(value);
    } catch (err) {
      const status = err?.status || err?.response?.status;
      const msg = String(err?.message || err?.errors?.email?.[0] || "");
      // Same answer whether or not an account exists for this email (don't reveal who has one)
      if (/can't find|exists|selected email is invalid/i.test(msg) || status === 422) {
        setSentTo(value);
      } else if (/wait|throttl/i.test(msg)) {
        setError(t("Please wait a minute before asking for another link."));
      } else {
        setError(t("The email could not be sent. Please try again in a moment."));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Grid container justifyContent="center" alignItems="center" sx={{ minHeight: "70vh", py: 5 }}>
      <Grid item xs={11} sm={8} md={6} lg={5} xl={4}>
        <Card sx={{ boxShadow: 3 }}>
          <SoftBox p={{ xs: 2.5, sm: 3.5 }}>
            <SoftBox textAlign="center" mb={3}>
              <SoftTypography variant="h4" fontWeight="bold" color="dark">
                {t("Forgot your password?")}
              </SoftTypography>
              <SoftTypography variant="button" color="text" fontWeight="regular" display="block">
                {t("Enter your email and we'll send you a link to choose a new password.")}
              </SoftTypography>
            </SoftBox>

            {sentTo ? (
              <SoftBox p={2} borderRadius="md" sx={{ bgcolor: "#f0fdf4", border: "1px solid #bbf7d0" }}>
                <SoftTypography variant="button" fontWeight="bold" display="block" sx={{ color: "#166534" }}>
                  {t("Check your inbox")}
                </SoftTypography>
                <SoftTypography variant="caption" display="block" sx={{ color: "#166534" }}>
                  {t("If an account exists for {{email}}, a link to reset your password is on its way. It can take a minute; check your spam folder too.", { email: sentTo })}
                </SoftTypography>
                <SoftButton variant="text" color="info" size="small" sx={{ mt: 1, px: 0 }} onClick={() => setSentTo("")}>
                  {t("Use another email")}
                </SoftButton>
              </SoftBox>
            ) : (
              <SoftBox component="form" role="form" onSubmit={submitHandler} noValidate>
                <SoftTypography component="label" htmlFor="forgot-email" variant="caption" fontWeight="bold" display="block" mb={0.75} ml={0.25}>
                  {t("Email Address")}
                </SoftTypography>
                <SoftInput
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={changeHandler}
                  error={Boolean(error)}
                  fullWidth
                />
                {error && (
                  <SoftTypography variant="caption" color="error" display="block" mt={0.5}>
                    {error}
                  </SoftTypography>
                )}
                <SoftBox mt={3}>
                  <SoftButton variant="gradient" color="info" fullWidth type="submit" disabled={isSubmitting} sx={{ py: 1.75 }}>
                    {isSubmitting ? t("Sending...") : t("Send the link")}
                  </SoftButton>
                </SoftBox>
              </SoftBox>
            )}

            <SoftBox mt={3} pt={2.5} textAlign="center" sx={{ borderTop: "1px solid #f0f2f5" }}>
              <SoftTypography component={Link} to="/auth/login" variant="button" color="info" fontWeight="bold">
                ← {t("Back to sign in")}
              </SoftTypography>
            </SoftBox>
          </SoftBox>
        </Card>
      </Grid>
    </Grid>
  );
}

export default Basic;