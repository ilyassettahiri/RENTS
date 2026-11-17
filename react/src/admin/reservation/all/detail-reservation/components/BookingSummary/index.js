import PropTypes from 'prop-types';
import { useState } from 'react';
import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import { useMarkPaid } from 'hooks/use-mark-paid';
import SoftTypography from "components/SoftTypography";
import Divider from "@mui/material/Divider";
import { useTranslation } from 'react-i18next';

function BookingSummary({ summary, rentalDays, reservationId = null }) {
  const { t } = useTranslation();
  const markPaid = useMarkPaid();
  const [saving, setSaving] = useState(false);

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
        <SoftTypography variant="button" fontWeight="medium" >
          {rentalDays} {rentalDays === 1 ? t('Day') : t('Days')}
        </SoftTypography>
      </SoftBox>

      <Divider sx={{ my: 1.5 }} />

      <SoftBox display="flex" justifyContent="space-between" mb={1}>
        <SoftTypography variant="button" fontWeight="bold">
          {t('Total Rental Fee')}:
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="medium">
          {totalAmount.toFixed(2)} {currency}
        </SoftTypography>
      </SoftBox>

      <SoftBox display="flex" justifyContent="space-between" mb={1}>
        <SoftTypography variant="button" color="text">
          {t('Advance Paid')}:
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="medium" >
          {totalPaid.toFixed(2)} {currency}
        </SoftTypography>
      </SoftBox>

      <SoftBox display="flex" justifyContent="space-between" mt={2} p={1.5} bgColor={remainingBalance > 0 ? "error-soft" : "grey-100"} borderRadius="md">
        <SoftTypography variant="subtitle2" fontWeight="bold">
          {t('Due at Handover / Pickup')}:
        </SoftTypography>
        <SoftTypography 
          variant="subtitle2" 
          fontWeight="medium" 
          color={remainingBalance > 0 ? "error" : "success"}
        >
          {remainingBalance.toFixed(2)} {currency}
        </SoftTypography>
      </SoftBox>

      {/* The rest was collected (cash at pickup, transfer received...): one tap, Undo in the toast */}
      {reservationId && remainingBalance > 0 && !['canceled', 'cancelled', 'rejected'].includes(summary.status) && (
        <SoftButton
          fullWidth
          size="small"
          variant="gradient"
          color="success"
          disabled={saving}
          sx={{ mt: 1.5 }}
          onClick={async () => {
            setSaving(true);
            await markPaid({ id: reservationId, total: totalAmount, paid: totalPaid });
            setSaving(false);
          }}
        >
          {t('Mark as paid')} ({remainingBalance.toFixed(2)} {currency})
        </SoftButton>
      )}
    </SoftBox>
  );
}

BookingSummary.propTypes = {
  summary: PropTypes.object.isRequired,
  rentalDays: PropTypes.number.isRequired,
  reservationId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default BookingSummary;