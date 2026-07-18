import { useMemo } from "react";
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { format, isValid } from "date-fns";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

function Header({ orderNumber, orderDate }) {
  const { t } = useTranslation();

  // Safely parse and format incoming timestamps to prevent app crashes
  const formattedDate = useMemo(() => {
    if (!orderDate) return "";
    const dateObj = new Date(orderDate);
    return isValid(dateObj) ? format(dateObj, "d MMM yyyy, h:mm a") : "";
  }, [orderDate]);

  return (
    <SoftBox display="flex" justifyContent="space-between" alignItems="center" py={1}>
      <SoftBox>
        <SoftBox mb={0.5}>
          <SoftTypography variant="h5" fontWeight="medium">
            {t('Reservation Details')}
          </SoftTypography>
        </SoftBox>
        
        <SoftBox display="flex" flexDirection="column" gap={0.25}>
          <SoftTypography component="p" variant="button" fontWeight="regular" color="text">
            {t('Reservation No.')} <strong>#{orderNumber}</strong>
          </SoftTypography>
          
          {formattedDate && (
            <SoftTypography component="p" variant="button" fontWeight="regular" color="secondary">
              {t('Created at')}: {formattedDate}
            </SoftTypography>
          )}
        </SoftBox>
      </SoftBox>
    </SoftBox>
  );
}

Header.propTypes = {
  orderNumber: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  orderDate: PropTypes.string,
};

export default Header;