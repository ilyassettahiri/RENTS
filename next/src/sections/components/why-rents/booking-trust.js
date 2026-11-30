'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';

import { useTranslate } from 'src/locales/use-locales';

import { ReportLink } from 'src/sections/components/report/report-dialog';


// Under a booking form: "Report this listing". The four promises (verified companies, free
// cancellation, pay at pickup, no fees) moved to the trust strip in the page content
// (listing-page/trust-strip.js), so the booking box is short enough to stay in view.

export default function BookingTrust({ tour }) {
  const { t } = useTranslate();
  return (
    <>
      {tour?.id && (
        <Box sx={{ mt: 1, textAlign: 'center' }}>
          <ReportLink target={{ listing_id: tour.id }} source="listing" title={tour?.attributes?.title} label={t('reportListing')} />
        </Box>
      )}
    </>
  );
}

BookingTrust.propTypes = {
  tour: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    attributes: PropTypes.object,
  }),
};
