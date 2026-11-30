'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';

import { useTranslate } from 'src/locales/use-locales';

import { ReportLink } from 'src/sections/components/report/report-dialog';

import WhyRents from './why-rents';

// Under a booking form: the four promises (verified companies, free cancellation, pay at pickup,
// no fees) and "Report this listing". Used on activity, tour and service pages; the rental
// listing page shows the same two blocks (listing-view.js).

export default function BookingTrust({ tour }) {
  const { t } = useTranslate();
  return (
    <>
      <WhyRents variant="compact" />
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
