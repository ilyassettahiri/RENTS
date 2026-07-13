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
// Optional service import (e.g., if you hook this to your Laravel backend later)
// import AuthService from "services/auth-service";

function Basic() {
  const { t } = useTranslation();
  
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  // SUCCESS: Updates state value while clearing visible invalid warnings on type
  const changeHandler = (e) => {
    setEmail(e.target.value);
    setError(false);
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccess(false);

    const mailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim() || !email.trim().match(mailFormat)) {
      setIsSubmitting(false);
      setError(true);
      return;
    }

    try {
      // SUCCESS: Placeholder logic for your recovery email dispatch action
      // await AuthService.forgotPassword({ email: email.trim() });
      setSuccess(true);
      setEmail("");
    } catch (err) {
      setError(true);
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Grid container justifyContent="center" alignItems="center" sx={{ minHeight: "75vh", py: 5 }}>
      <Grid item xs={11} sm={10} md={6} lg={4}>
        <SoftBox mb={3}>
          <Card sx={{ boxShadow: 3 }}>
            <SoftBox pt={4} px={3} pb={1} textAlign="center">
              <SoftTypography variant="h4" fontWeight="bold" color="dark">
                {t("Reset password")}
              </SoftTypography>
              <SoftTypography variant="body2" color="text" sx={{ mt: 1 }}>
                {success 
                  ? t("Check your inbox! We've sent you a recovery link.") 
                  : t("You will receive an e-mail in maximum 60 seconds")}
              </SoftTypography>
            </SoftBox>
            
            <SoftBox p={3}>
              <SoftBox component="form" role="form" onSubmit={submitHandler}>
                <SoftBox mb={2}>
                  <SoftInput 
                    type="email" 
                    placeholder="Email Address" 
                    value={email}
                    onChange={changeHandler}
                    error={error}
                    fullWidth
                  />
                  {error && (
                    <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                      Please provide a valid email address.
                    </SoftTypography>
                  )}
                </SoftBox>
                
                <SoftBox mt={4} mb={1}>
                  <SoftButton 
                    variant="gradient" 
                    color="info" 
                    size="large" 
                    fullWidth 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t("Sending...") : t("Send Link")}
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

export default Basic;