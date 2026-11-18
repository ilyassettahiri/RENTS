import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";

import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";

import ChangePassword from "admin/settings/security/components/ChangePassword";
import PasswordRequirements from "admin/settings/security/components/PasswordRequirements";

// Security: change password, the real password rule, and where to see signed-in devices.
// (The "Security settings" switches — SMS for payments, Find My Device, PIN lock... — and the
// "Two-factor authentication: Enable" button were template content with no action: removed so
// sellers don't think they are protected by settings that don't exist.)
function Security() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <SoftBox mt={3}>
      <SoftBox mb={2}>
        <SoftTypography variant="h4" fontWeight="bold" lineHeight={1.2}>
          {t("Security")}
        </SoftTypography>
        <SoftTypography variant="button" color="text" fontWeight="regular">
          {t("Your password and the devices signed in to your account.")}
        </SoftTypography>
      </SoftBox>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <ChangePassword state={state} />
        </Grid>
        <Grid item xs={12} md={5}>
          <PasswordRequirements />

          <Card sx={{ mt: 3, p: 2.5 }}>
            <SoftBox display="flex" alignItems="center" gap={1} mb={0.5}>
              <Icon sx={{ color: "#0ea5e9" }}>devices</Icon>
              <SoftTypography variant="h6" fontWeight="bold">
                {t("Signed-in devices")}
              </SoftTypography>
            </SoftBox>
            <SoftTypography variant="button" color="text" fontWeight="regular" display="block" mb={1.5}>
              {t("See where your account is signed in and sign out devices you don't recognise.")}
            </SoftTypography>
            <SoftButton variant="outlined" color="info" size="small" onClick={() => navigate("/settings/account#sessions")}>
              {t("Manage devices")}
            </SoftButton>
          </Card>

          <Card sx={{ mt: 3, p: 2.5 }}>
            <SoftTypography variant="h6" fontWeight="bold">
              {t("Questions about security?")}
            </SoftTypography>
            <SoftTypography variant="button" color="text" fontWeight="regular" display="block" mb={1.5}>
              {t("If something looks wrong with your account, contact us.")}
            </SoftTypography>
            <SoftButton component="a" href="https://rents.ma/contact-us" target="_blank" rel="noopener noreferrer" variant="text" color="info" size="small" sx={{ px: 0 }}>
              {t("Contact us")} ↗
            </SoftButton>
          </Card>
        </Grid>
      </Grid>
    </SoftBox>
  );
}

export default Security;
