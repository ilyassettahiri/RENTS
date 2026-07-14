import { useLocation } from "react-router-dom";

// @mui material components
import Grid from "@mui/material/Grid";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";

// Security page components
import Securitysettings from "admin/settings/security/components/SecuritySettings";
import Authentication from "admin/settings/security/components/Authentication";
import ChangePassword from "admin/settings/security/components/ChangePassword";
import PasswordRequirements from "admin/settings/security/components/PasswordRequirements";

function Security() {
  const { state } = useLocation();

  return (
    <SoftBox mt={5}>
      {/* Password Management Section */}
      <SoftBox mb={7}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <ChangePassword state={state} />
          </Grid>
          <Grid item xs={12} md={6}>
            <PasswordRequirements />
          </Grid>
        </Grid>
      </SoftBox>

      {/* Two-Factor and System Settings Section */}
      <SoftBox mb={3}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Securitysettings />
          </Grid>
          <Grid item xs={12} md={6}>
            <Authentication />
          </Grid>
        </Grid>
      </SoftBox>
    </SoftBox>
  );
}

export default Security;