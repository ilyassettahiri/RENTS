import { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

// @mui material components
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftButton from "components/SoftButton";
import SoftAlert from "components/SoftAlert";

// Security page components
import FormField from "admin/components/FormField";

import AuthService from "services/auth-service";
import CrudService from "services/cruds-service";

function ChangePassword() {
  const { t } = useTranslation();
  const isMounted = useRef(true);

  const [userId, setUserId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState({ value: false, color: "info", message: "" });

  const [formValues, setFormValues] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [errors, setErrors] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  // Track component mount status to avoid memory leak state updates
  useEffect(() => {
    isMounted.current = true;
    
    async function loadUserProfile() {
      try {
        const response = await AuthService.getProfile();
        if (response && response.data && isMounted.current) {
          setUserId(response.data.id);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    }

    loadUserProfile();

    return () => {
      isMounted.current = false;
    };
  }, []);

  // Reset notification after 5 seconds
  useEffect(() => {
    if (notification.value) {
      const timer = setTimeout(() => {
        if (isMounted.current) {
          setNotification({ value: false, color: "info", message: "" });
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Unified validation rule runner
  const validateField = (name, value) => {
    if (!value || value.trim().length < 1) {
      return t("This field is required.");
    }
    if (value.length > 255) {
      return t("Cannot exceed 255 characters.");
    }
    return "";
  };

  // Single unified dynamic input change handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    
    // Validate on the fly
    const fieldError = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Run structural validation across all inputs
    const tempErrors = {
      oldPassword: validateField("oldPassword", formValues.oldPassword),
      newPassword: validateField("newPassword", formValues.newPassword),
      confirmNewPassword: validateField("confirmNewPassword", formValues.confirmNewPassword),
    };

    // Same rule as the server: at least 8 characters (it failed later with a misleading message)
    if (!tempErrors.newPassword && formValues.newPassword.length < 8) {
      tempErrors.newPassword = t("Use at least 8 characters.");
    }
    // Check matching passwords
    if (!tempErrors.newPassword && !tempErrors.confirmNewPassword) {
      if (formValues.newPassword !== formValues.confirmNewPassword) {
        tempErrors.confirmNewPassword = t("The New Password and Confirm New Password must match.");
      }
    }

    setErrors(tempErrors);

    const hasErrors = Object.values(tempErrors).some((err) => err !== "");
    if (hasErrors || !userId) {
      setIsSubmitting(false);
      return;
    }

    try {
      const passwordData = {
        oldPassword: formValues.oldPassword,
        newPassword: formValues.newPassword,
        confirmNewPassword: formValues.confirmNewPassword,
      };
    
      await CrudService.updateUser(passwordData, userId);
    
      if (isMounted.current) {
        setNotification({
          value: true,
          color: "success",
          message: t("Password updated successfully."),
        });
      
        // Reset form states
        setFormValues({ oldPassword: "", newPassword: "", confirmNewPassword: "" });
        setErrors({ oldPassword: "", newPassword: "", confirmNewPassword: "" });
      }
    } catch (error) {
      console.error("Failed to change password:", error);
      // Say why: wrong current password, or the server's rule (it always said "verify your current password")
      if (isMounted.current && /old password/i.test(String(error?.error || error?.message || ""))) {
        setErrors((prev) => ({ ...prev, oldPassword: t("Your current password is incorrect.") }));
      } else if (isMounted.current && error?.errors?.newPassword) {
        setErrors((prev) => ({ ...prev, newPassword: t([].concat(error.errors.newPassword)[0]) }));
      }
      if (isMounted.current) {
        setNotification({
          value: true,
          color: "error",
          message: t("Failed to update password. Please verify your current password and try again."),
        });
      }
    } finally {
      if (isMounted.current) {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <Card id="change-password">
      <SoftBox component="form" p={2} onSubmit={submitHandler}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FormField
              label={t("Current Password")}
              placeholder="***********"
              inputProps={{ type: "password" }}
              name="oldPassword"
              value={formValues.oldPassword}
              onChange={handleInputChange}
              error={!!errors.oldPassword}
            />
            {errors.oldPassword && (
              <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                {errors.oldPassword}
              </SoftTypography>
            )}
          </Grid>
          
          <Grid item xs={12}>
            <FormField
              label={t("New Password")}
              placeholder="***********"
              inputProps={{ type: "password" }}
              name="newPassword"
              value={formValues.newPassword}
              onChange={handleInputChange}
              error={!!errors.newPassword}
            />
            {errors.newPassword && (
              <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                {errors.newPassword}
              </SoftTypography>
            )}
          </Grid>
          
          <Grid item xs={12}>
            <FormField
              label={t("Confirm New Password")}
              placeholder="***********"
              inputProps={{ type: "password" }}
              name="confirmNewPassword"
              value={formValues.confirmNewPassword}
              onChange={handleInputChange}
              error={!!errors.confirmNewPassword}
            />
            {errors.confirmNewPassword && (
              <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                {errors.confirmNewPassword}
              </SoftTypography>
            )}
          </Grid>
        </Grid>
        
        <SoftBox mt={2}>
          <SoftButton
            sx={{ py: 1.8 }}
            variant="gradient"
            color="info"
            fullWidth
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? t("Saving...") : t("Update Password")}
          </SoftButton>
        </SoftBox>
        
        {notification.value && (
          <SoftAlert color={notification.color} mt="20px">
            <SoftTypography variant="body2" color="white">
              {notification.message}
            </SoftTypography>
          </SoftAlert>
        )}
      </SoftBox>
    </Card>
  );
}

export default ChangePassword;