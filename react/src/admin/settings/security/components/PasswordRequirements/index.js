import Card from "@mui/material/Card";
import SoftBox from "components/SoftBox";
import { useTranslation } from "react-i18next";
import SoftTypography from "components/SoftTypography";

function PasswordRequirements() {
  const { t } = useTranslation();

  // The real rule is at least 8 characters (the server's check); the old list said "Min 6"
  // and asked for a special character the server does not require.
  const passwordRequirements = [
    t("At least 8 characters (required)"),
    t("Mix letters and numbers, or use a few words together"),
    t("Don't reuse a password from another website"),
  ];

  const renderPasswordRequirements = passwordRequirements.map((item, key) => {
    const itemKey = `element-${key}`;

    return (
      <SoftBox key={itemKey} component="li" color="text" fontSize="1.25rem" lineHeight={1.25}>
        <SoftTypography variant="button" color="text" fontWeight="regular" verticalAlign="middle">
          {item}
        </SoftTypography>
      </SoftBox>
    );
  });

  return (
    <Card id="change-password">
      <SoftBox pt={2} px={2} lineHeight={1}>
        <SoftTypography variant="h6" fontWeight="medium">
          {t("Password requirements")}
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="regular" color="text">
          {t("What makes a good password:")}
        </SoftTypography>
      </SoftBox>
      <SoftBox p={2}>
        <SoftBox component="ul" m={0} pl={3.25} mb={{ xs: 8, sm: 0 }}>
          {renderPasswordRequirements}
        </SoftBox>
      </SoftBox>
    </Card>
  );
}

export default PasswordRequirements;
