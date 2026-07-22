import PropTypes from 'prop-types';
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import Divider from "@mui/material/Divider";
import { useTranslation } from 'react-i18next';

function BookingSummary({ summary, rentalDays }) {
  const { t } = useTranslation();

  const currency = summary.currency || 'MAD';
  const pricePerDay = summary.price ? parseFloat(summary.price) : 0;
  const totalAmount = summary.total ? parseFloat(summary.total) : 0;
  const totalPaid = summary.total_paid ? parseFloat(summary.total_paid) : 0;
  const remainingBalance = Math.max(0, totalAmount - totalPaid);

  return (
    <SoftBox>
      <SoftTypography variant="h6" fontWeight="bold" mb={2}>
        {t('Financial Breakdown')}
      </SoftTypography>

      <SoftBox display="flex" justifyContent="space-between" mb={1}>
        <SoftTypography variant="button" color="text">
          {t('Daily Rate')}:
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="medium">
          {pricePerDay.toFixed(2)} {currency} / {t('day')}
        </SoftTypography>
      </SoftBox>

      <SoftBox display="flex" justifyContent="space-between" mb={1}>
        <SoftTypography variant="button" color="text">
          {t('Duration')}:
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="medium" color="info">
          {rentalDays} {rentalDays === 1 ? t('Day') : t('Days')}
        </SoftTypography>
      </SoftBox>

      <Divider sx={{ my: 1.5 }} />

      <SoftBox display="flex" justifyContent="space-between" mb={1}>
        <SoftTypography variant="button" fontWeight="bold">
          {t('Total Rental Fee')}:
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="bold">
          {totalAmount.toFixed(2)} {currency}
        </SoftTypography>
      </SoftBox>

      <SoftBox display="flex" justifyContent="space-between" mb={1}>
        <SoftTypography variant="button" color="text">
          {t('Advance Paid')}:
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="bold" color="success">
          {totalPaid.toFixed(2)} {currency}
        </SoftTypography>
      </SoftBox>

      <SoftBox display="flex" justifyContent="space-between" mt={2} p={1.5} bgColor={remainingBalance > 0 ? "error-soft" : "grey-100"} borderRadius="md">
        <SoftTypography variant="subtitle2" fontWeight="bold">
          {t('Due at Handover / Pickup')}:
        </SoftTypography>
        <SoftTypography 
          variant="subtitle2" 
          fontWeight="bold" 
          color={remainingBalance > 0 ? "error" : "success"}
        >
          {remainingBalance.toFixed(2)} {currency}
        </SoftTypography>
      </SoftBox>
    </SoftBox>
  );
}

BookingSummary.propTypes = {
  summary: PropTypes.object.isRequired,
  rentalDays: PropTypes.number.isRequired,
};

export default BookingSummary;