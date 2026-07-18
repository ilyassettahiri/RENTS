import PropTypes from 'prop-types';
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftTypography from "components/SoftTypography";
import Divider from "@mui/material/Divider";

function OrderSummary({ summary }) {
  const { t } = useTranslation();

  // Normalize active currency fallback
  const currency = summary.currency || 'dh';

  // Calculate the number of reservation days
  const reservationStartDate = summary.reservationstart ? new Date(summary.reservationstart) : null;
  const reservationEndDate = summary.reservationsend ? new Date(summary.reservationsend) : null;
  
  const numberOfDays = reservationStartDate && reservationEndDate 
    ? Math.ceil((reservationEndDate - reservationStartDate) / (1000 * 60 * 60 * 24)) 
    : 0;

  // Sourcing absolute transactional truth directly from backend calculations
  const pricePerDay = summary.price ? parseFloat(summary.price) : 0;
  const totalAmount = summary.total ? parseFloat(summary.total) : 0;
  const totalPaid = summary.total_paid ? parseFloat(summary.total_paid) : 0;
  
  // Calculate remaining balance safety margins
  const remainingBalance = Math.max(0, totalAmount - totalPaid);

  return (
    <>
      <SoftBox mb={2}>
        <SoftTypography variant="h6" fontWeight="medium">
          {t('Order Summary')}
        </SoftTypography>
      </SoftBox>

      {/* Base Rental Pricing Metrics */}
      <SoftBox display="flex" justifyContent="space-between" mb={0.5}>
        <SoftTypography variant="button" fontWeight="regular" color="text">
          {t('Price per Day')}:
        </SoftTypography>
        <SoftBox ml={1}>
          <SoftTypography variant="body2" fontWeight="medium">
            {summary.price ? `${pricePerDay.toFixed(2)} ${currency}` : t('No Price Available')}
          </SoftTypography>
        </SoftBox>
      </SoftBox>

      {/* Duration Tracking Breakdowns */}
      <SoftBox display="flex" justifyContent="space-between" mb={0.5}>
        <SoftTypography variant="button" fontWeight="regular" color="text">
          {t('Number of Days')}:
        </SoftTypography>
        <SoftBox ml={1}>
          <SoftTypography variant="body2" fontWeight="medium" color="info">
            {numberOfDays ? `${numberOfDays} ${t('Days')}` : t('No Reservation Dates Available')}
          </SoftTypography>
        </SoftBox>
      </SoftBox>

      <Divider sx={{ my: 1.5 }} />

      {/* Transaction Records */}
      <SoftBox display="flex" justifyContent="space-between" mb={0.5}>
        <SoftTypography variant="button" fontWeight="regular" color="text">
          {t('Total Amount')}:
        </SoftTypography>
        <SoftBox ml={1}>
          <SoftTypography variant="body2" fontWeight="bold">
            {totalAmount.toFixed(2)} {currency}
          </SoftTypography>
        </SoftBox>
      </SoftBox>

      <SoftBox display="flex" justifyContent="space-between" mb={0.5}>
        <SoftTypography variant="button" fontWeight="regular" color="text">
          {t('Total Paid')}:
        </SoftTypography>
        <SoftBox ml={1}>
          <SoftTypography variant="body2" fontWeight="medium" color="success">
            {totalPaid.toFixed(2)} {currency}
          </SoftTypography>
        </SoftBox>
      </SoftBox>

      {/* Outstanding Ledger Balance Visibility */}
      <SoftBox display="flex" justifyContent="space-between" mt={2}>
        <SoftTypography variant="body1" fontWeight="light" color="text">
          {t('Remaining Balance')}:
        </SoftTypography>
        <SoftBox ml={1}>
          <SoftTypography 
            variant="body1" 
            fontWeight="bold" 
            color={remainingBalance > 0 ? "error" : "info"}
          >
            {remainingBalance.toFixed(2)} {currency}
          </SoftTypography>
        </SoftBox>
      </SoftBox>
    </>
  );
}

OrderSummary.propTypes = {
  summary: PropTypes.shape({
    title: PropTypes.string,
    price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    currency: PropTypes.string,
    status: PropTypes.string,
    reservationstart: PropTypes.string,
    reservationsend: PropTypes.string,
    total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    total_paid: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
};

export default OrderSummary;