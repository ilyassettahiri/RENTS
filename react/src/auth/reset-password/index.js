import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";
import SoftButton from "components/SoftButton";

import { useTranslation } from 'react-i18next';
// import AuthService from "services/auth-service";

function ResetPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inputs, setInputs] = useState({
    password: "",
    confirmPass: "",
  });

  const [errors, setErrors] = useState({
    passwordError: false,
    confirmPassError: false,
    globalError: "",
  });

  // SUCCESS: Updates values dynamically and flushes text validation indicators on-type
  const changeHandler = (e) => {
    const { name, value } = e.target;
    setInputs((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ 
      ...prev, 
      [`${name}Error`]: false,
      globalError: "" 
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (inputs.password.trim().length < 8 || inputs.password.length > 255) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, passwordError: true }));
      return;
    }

    if (inputs.confirmPass.trim() !== inputs.password.trim()) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, confirmPassError: true }));
      return;
    }

    // Extract recovery tokens automatically out of URL query parameters if present
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    const payload = {
      token,
      email,
      password: inputs.password,
      password_confirmation: inputs.confirmPass,
    };

    try {
      // await AuthService.resetPassword(payload);
      navigate("/auth/login", { replace: true });
    } catch (err) {
      setIsSubmitting(false);
      setErrors((prev) => ({
        ...prev,
        globalError: err?.message || "Failed to reset password. Please try again."
      }));
    }
  };

  return (
    <Grid container justifyContent="center" alignItems="center" sx={{ minHeight: "75vh", py: 5 }}>
      <Grid item xs={11} sm={10} md={6} lg={4}>
        <SoftBox mb={3}>
          <Card sx={{ boxShadow: 3 }}>
            <SoftBox pt={4} px={3} pb={1} textAlign="center">
              <SoftTypography variant="h4" fontWeight="bold" color="dark">
                {t("Create New Password")}
              </SoftTypography>
              <SoftTypography variant="body2" color="text" sx={{ mt: 1 }}>
                {t("Enter your new secure password details below.")}
              </SoftTypography>
            </SoftBox>
            
            <SoftBox p={3}>
              <SoftBox component="form" role="form" onSubmit={submitHandler}>
                <SoftBox mb={2}>
                  <SoftInput 
                    type="password" 
                    name="password"
                    placeholder="New Password" 
                    value={inputs.password}
                    onChange={changeHandler}
                    error={errors.passwordError}
                    fullWidth
                  />
                  {errors.passwordError && (
                    <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                      Password must be at least 8 characters long.
                    </SoftTypography>
                  )}
                </SoftBox>

                <SoftBox mb={2}>
                  <SoftInput 
                    type="password" 
                    name="confirmPass"
                    placeholder="Confirm New Password" 
                    value={inputs.confirmPass}
                    onChange={changeHandler}
                    error={errors.confirmPassError}
                    fullWidth
                  />
                  {errors.confirmPassError && (
                    <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                      The passwords must match.
                    </SoftTypography>
                  )}
                </SoftBox>

                {errors.globalError && (
                  <SoftBox mb={2}>
                    <SoftTypography variant="caption" color="error" fontWeight="medium">
                      {errors.globalError}
                    </SoftTypography>
                  </SoftBox>
                )}
                
                <SoftBox mt={4} mb={1}>
                  <SoftButton 
                    variant="gradient" 
                    color="info" 
                    size="large" 
                    fullWidth 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t("Updating...") : t("Update Password")}
                  </SoftButton>
                </SoftBox>
              </SoftBox>
            </SoftBox>
          </Card>
        </SoftBox>
      </Grid>
    </Grid>
  );
}

export default ResetPassword;