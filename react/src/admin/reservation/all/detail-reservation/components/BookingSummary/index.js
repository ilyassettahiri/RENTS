import PropTypes from 'prop-types';
import { useState } from 'react';
import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import { useMarkPaid } from 'hooks/use-mark-paid';
import SoftTypography from "components/SoftTypography";
import Divider from "@mui/material/Divider";
import { useTranslation } from 'react-i18next';
import { formatMAD } from 'admin/listing/all/product-price-sample';
import { startsOnSite } from 'utils/booking-kind';
import { unitLabel } from 'utils/listing-labels';

function BookingSummary({ summary, rentalDays, reservationId = null }) {
  const { t, i18n } = useTranslation();
  // Same amounts as the bookings list ("6 500 MAD", not "6500.00 MAD"); French puts a space before ":"
  const money = (n) => formatMAD(n, i18n.language);
  const colon = String(i18n.language || '').startsWith('fr') ? '\u00a0:' : ':';
  const markPaid = useMarkPaid();
  const [saving, setSaving] = useState(false);

  const pricePerDay = summary.price ? parseFloat(summary.price) : 0;
  const totalAmount = summary.total ? parseFloat(summary.total) : 0;
  const totalPaid = summary.total_paid ? parseFloat(summary.total_paid) : 0;
  const remainingBalance = Math.max(0, totalAmount - totalPaid);
  // Activities, tours, services are paid on site; prices per hour, trip, night... are not "/ day"
  const onSite = startsOnSite(summary.category);
  const perDay = ['day', ''].includes(String(summary.per || '').trim().toLowerCase());

  return (
    <SoftBox>
      <SoftTypography variant="h6" fontWeight="bold" mb={2}>
        {t('Financial Breakdown')}
      </SoftTypography>

      <SoftBox display="flex" justifyContent="space-between" mb={1}>
        <SoftTypography variant="button" color="text">
          {t(perDay ? 'Daily Rate' : 'Price')}{colon}
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="medium">
          {money(pricePerDay)} / {unitLabel(t, summary.per, summary.category)}
        </SoftTypography>
      </SoftBox>

      <SoftBox display="flex" justifyContent="space-between" mb={1}>
        <SoftTypography variant="button" color="text">
          {t('Duration')}{colon}
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="medium" >
          {t('dayCount', { count: rentalDays })}
        </SoftTypography>
      </SoftBox>

      <Divider sx={{ my: 1.5 }} />

      <SoftBox display="flex" justifyContent="space-between" mb={1}>
        <SoftTypography variant="button" fontWeight="bold">
          {t(onSite ? 'Total' : 'Total Rental Fee')}{colon}
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="medium">
          {money(totalAmount)}
        </SoftTypography>
      </SoftBox>

      <SoftBox display="flex" justifyContent="space-between" mb={1}>
        <SoftTypography variant="button" color="text">
          {t('Advance Paid')}{colon}
        </SoftTypography>
        <SoftTypography variant="button" fontWeight="medium" >
          {money(totalPaid)}
        </SoftTypography>
      </SoftBox>

      {/* Light red while money is still to collect ("error-soft" is not a theme colour: the box
          showed no background, only an indent) */}
      <SoftBox display="flex" justifyContent="space-between" mt={2} p={1.5} bgColor={remainingBalance > 0 ? "rgba(234, 6, 6, 0.07)" : "grey-100"} borderRadius="md">
        <SoftTypography variant="subtitle2" fontWeight="bold">
          {t(onSite ? 'Due on site' : 'Due at Handover / Pickup')}{colon}
        </SoftTypography>
        <SoftTypography 
          variant="subtitle2" 
          fontWeight="medium" 
          color={remainingBalance > 0 ? "error" : "success"}
        >
          {money(remainingBalance)}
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
          {t('Mark as paid')} ({money(remainingBalance)})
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