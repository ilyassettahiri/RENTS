import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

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
import Icon from "@mui/material/Icon";
import { toast } from "components/snackbar";

function ResetPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [show, setShow] = useState(false);
  const [inputs, setInputs] = useState({ password: "", confirmPass: "" });
  const [errors, setErrors] = useState({ password: "", confirmPass: "", global: "" });
  const [linkExpired, setLinkExpired] = useState(false);

  const changeHandler = (e) => {
    const { name, value } = e.target;
    setInputs((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", global: "" }));
  };

  // Saves the new password for real (the call was commented out: the page went back to the login
  // without changing anything).
  const submitHandler = async (e) => {
    e.preventDefault();
    if (inputs.password.length < 8 || inputs.password.length > 255) {
      setErrors((prev) => ({ ...prev, password: t("Use at least 8 characters.") }));
      return;
    }
    if (inputs.confirmPass !== inputs.password) {
      setErrors((prev) => ({ ...prev, confirmPass: t("The two passwords are different.") }));
      return;
    }
    setIsSubmitting(true);
    try {
      await AuthService.resetPassword({ token, email, password: inputs.password, password_confirmation: inputs.confirmPass });
      toast.success(t("Password changed. You can sign in with your new password."));
      navigate("/auth/login", { replace: true });
    } catch (err) {
      setIsSubmitting(false);
      const msg = String(err?.message || "");
      if (/token|invalid|expired/i.test(msg)) setLinkExpired(true);
      else setErrors((prev) => ({ ...prev, global: msg ? t(msg) : t("The password could not be changed. Please try again.") }));
    }
  };

  const eye = (
    <SoftBox
      component="button"
      type="button"
      onClick={() => setShow((v) => !v)}
      aria-label={show ? t("Hide password") : t("Show password")}
      sx={{ border: 0, background: "none", p: 0, cursor: "pointer", color: "#8392ab", display: "flex" }}
    >
      <Icon fontSize="small">{show ? "visibility_off" : "visibility"}</Icon>
    </SoftBox>
  );

  const missingLink = !token || !email;

  return (
    <Grid container justifyContent="center" alignItems="center" sx={{ minHeight: "70vh", py: 5 }}>
      <Grid item xs={11} sm={8} md={6} lg={5} xl={4}>
        <Card sx={{ boxShadow: 3 }}>
          <SoftBox p={{ xs: 2.5, sm: 3.5 }}>
            <SoftBox textAlign="center" mb={3}>
              <SoftTypography variant="h4" fontWeight="bold" color="dark">
                {t("Choose a new password")}
              </SoftTypography>
              {email && (
                <SoftTypography variant="button" color="text" fontWeight="regular" display="block">
                  {t("For {{email}}", { email })}
                </SoftTypography>
              )}
            </SoftBox>

            {missingLink || linkExpired ? (
              <SoftBox p={2} borderRadius="md" sx={{ bgcolor: "#fef2f2", border: "1px solid #fecaca" }}>
                <SoftTypography variant="button" fontWeight="bold" display="block" color="error">
                  {missingLink ? t("This reset link is incomplete.") : t("This reset link has expired or was already used.")}
                </SoftTypography>
                <SoftTypography variant="caption" display="block" color="text">
                  {t("Ask for a new link and use the most recent email.")}
                </SoftTypography>
                <SoftButton component={Link} to="/auth/forgot-password" variant="gradient" color="info" size="small" sx={{ mt: 1.5 }}>
                  {t("Send me a new link")}
                </SoftButton>
              </SoftBox>
            ) : (
              <SoftBox component="form" role="form" onSubmit={submitHandler} noValidate>
                <SoftBox mb={2.5}>
                  <SoftTypography component="label" htmlFor="new-password" variant="caption" fontWeight="bold" display="block" mb={0.75} ml={0.25}>
                    {t("New password")}
                  </SoftTypography>
                  <SoftInput
                    id="new-password"
                    type={show ? "text" : "password"}
                    name="password"
                    autoComplete="new-password"
                    value={inputs.password}
                    onChange={changeHandler}
                    error={Boolean(errors.password)}
                    fullWidth
                    icon={{ direction: "right", component: eye }}
                  />
                  <SoftTypography variant="caption" color={errors.password ? "error" : "text"} display="block" mt={0.5}>
                    {errors.password || t("At least 8 characters.")}
                  </SoftTypography>
                </SoftBox>
                <SoftBox mb={1}>
                  <SoftTypography component="label" htmlFor="confirm-password" variant="caption" fontWeight="bold" display="block" mb={0.75} ml={0.25}>
                    {t("Confirm the new password")}
                  </SoftTypography>
                  <SoftInput
                    id="confirm-password"
                    type={show ? "text" : "password"}
                    name="confirmPass"
                    autoComplete="new-password"
                    value={inputs.confirmPass}
                    onChange={changeHandler}
                    error={Boolean(errors.confirmPass)}
                    fullWidth
                  />
                  {errors.confirmPass && (
                    <SoftTypography variant="caption" color="error" display="block" mt={0.5}>
                      {errors.confirmPass}
                    </SoftTypography>
                  )}
                </SoftBox>
                {errors.global && (
                  <SoftBox mt={2} p={1.25} borderRadius="md" sx={{ bgcolor: "#fef2f2", border: "1px solid #fecaca" }}>
                    <SoftTypography variant="caption" color="error" fontWeight="medium">
                      {errors.global}
                    </SoftTypography>
                  </SoftBox>
                )}
                <SoftBox mt={3}>
                  <SoftButton variant="gradient" color="info" fullWidth type="submit" disabled={isSubmitting} sx={{ py: 1.75 }}>
                    {isSubmitting ? t("Saving...") : t("Save the new password")}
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

export default ResetPassword;