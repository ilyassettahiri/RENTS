// @mui material components
import Card from "@mui/material/Card";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from "react-i18next";
import SoftTypography from "components/SoftTypography";
import SoftButton from "components/SoftButton";

// Account deletion is done on request (listings, reservations and payment records are
// involved). The "Deactivate" and "Delete Account" buttons that used to be here did nothing.
const SUPPORT_EMAIL = "contact@rents.ma";

function DeleteAccount() {
  const { t } = useTranslation();
  const subject = encodeURIComponent(t("Account deletion request"));
  const body = encodeURIComponent(t("Hello, please delete my RENTS.ma account and my store. My account email is:"));

  return (
    <Card id="delete-account">
      <SoftBox p={3} lineHeight={1}>
        <SoftBox mb={1}>
          <SoftTypography variant="h5">{t("Delete Account")}</SoftTypography>
        </SoftBox>
        <SoftTypography variant="button" color="text" fontWeight="regular">
          {t("To delete your account and your store, send us a request from your account email. We'll confirm before anything is deleted. This cannot be undone.")}
        </SoftTypography>
      </SoftBox>
      <SoftBox pb={3} px={3}>
        <SoftButton
          component="a"
          href={`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`}
          variant="outlined"
          color="error"
        >
          {t("Request account deletion")}
        </SoftButton>
        <SoftTypography variant="caption" color="text" display="block" mt={1}>
          {SUPPORT_EMAIL}
        </SoftTypography>
      </SoftBox>
    </Card>
  );
}

export default DeleteAccount;
