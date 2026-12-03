/* eslint-disable react/prop-types */

// @mui material components
import Grid from "@mui/material/Grid";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftSelect from "components/SoftSelect";
import { useTranslation } from 'react-i18next';

// NewProduct page components
import FormField from "admin/components/FormField";

function Policy({ policy, onPolicyChange }) {

  const { t } = useTranslation();


  
   
   return (
    <SoftBox>
      <SoftBox>
        <Grid container spacing={3}>
          {/* Policy A */}
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Policy 1")}
              placeholder={t("Eg: Free cancellation within 24 hours")}
              name="policiea"
              value={policy.policiea.value}
              onChange={onPolicyChange}
              error={policy.policiea.error}
              required={false}
            />
            {policy.policiea.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(policy.policiea.textError || "Policy A is required")}
              </SoftTypography>
            )}
          </Grid>

          {/* Policy B */}
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Policy 2")}
              placeholder={t("Eg: Deposit required for booking")}
              name="policieb"
              value={policy.policieb.value}
              onChange={onPolicyChange}
              error={policy.policieb.error}
              required={false}
            />
            {policy.policieb.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(policy.policieb.textError || "Policy B is required")}
              </SoftTypography>
            )}
          </Grid>

          {/* Policy C */}
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Policy 3")}
              placeholder={t("Eg: Identification required")}
              name="policiec"
              value={policy.policiec.value}
              onChange={onPolicyChange}
              error={policy.policiec.error}
              required={false}
            />
            {policy.policiec.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(policy.policiec.textError || "Policy C is required")}
              </SoftTypography>
            )}
          </Grid>

          {/* Policy D */}
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Policy 4")}
              placeholder={t("Eg: No smoking allowed")}
              name="policied"
              value={policy.policied.value}
              onChange={onPolicyChange}
              error={policy.policied.error}
              required={false}
            />
            {policy.policied.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(policy.policied.textError || "Policy D is required")}
              </SoftTypography>
            )}
          </Grid>
        </Grid>
      </SoftBox>
    </SoftBox>
  );


}


export default Policy;
