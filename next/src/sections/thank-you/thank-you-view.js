'use client';

import { useMemo, useEffect, useContext } from 'react';
import PropTypes from 'prop-types';
import { useQuery } from '@tanstack/react-query';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import GlobalStyles from '@mui/material/GlobalStyles';

import { RouterLink } from 'src/routes/components';
import { useTranslate } from 'src/locales/use-locales';
import Map from 'src/components/map';
import Iconify from 'src/components/iconify';
import CrudService from 'src/services/cruds-service';
import { AuthContext } from 'src/context/AuthContextProvider';

import ThankYouSummarySkeleton from 'src/sections/thank-you/thank-you-summary-skeleton';
import { trackOnce } from 'src/utils/analytics';
import { startsOnSite } from 'src/utils/price-display';

import ThankYouSummary from './thank-you-summary';
import AddToCalendar from './add-to-calendar';

export default function ThankYouView({ params }) {
  const { checkout_id } = params;
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';
  const { isAuthenticated } = useContext(AuthContext);

  const { data: thankyouData, isLoading, error: thankyouError } = useQuery({
    queryKey: ['thankYou', checkout_id],
    queryFn: () => CrudService.getThankYou(checkout_id),
  });

  const reservationData = useMemo(() => {
    if (thankyouError) return null;
    return thankyouData?.data || null;
  }, [thankyouData, thankyouError]);

  // Booking made: counted once per booking in Google Analytics (mark "booking_completed" as a
  // key event there). Value in MAD, as paid to the company at pickup.
  useEffect(() => {
    const a = reservationData?.attributes;
    if (!a) return;
    trackOnce(`booking-${checkout_id}`, 'booking_completed', {
      value: Number(a.total) || 0,
      currency: 'MAD',
      category: a.listing?.category || a.category || undefined,
      city: a.city || a.listing?.city || undefined,
      language: lang,
    });
  }, [reservationData, checkout_id, lang]);

  // Activities, tours and services: "on site" / "meeting point" wording instead of pickup
  const onSite = startsOnSite(reservationData?.attributes?.listing?.category || reservationData?.attributes?.category);

  // A wrong or incomplete link (or a removed booking) said "Reservation Confirmed!" above an
  // empty summary. Now it says the booking was not found and where to find the real one.
  if (!isLoading && !reservationData) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 8, md: 12 }, textAlign: 'center' }}>
        <Iconify icon="solar:document-text-bold-duotone" width={56} sx={{ color: 'text.disabled', mb: 2 }} />
        <Typography variant="h4" component="h1" sx={{ mb: 1 }}>
          {t('Booking not found')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          {t('This link may be wrong or incomplete. Your confirmation email has the right link, and your bookings are also in your account.')}
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
          <Button
            component={RouterLink}
            href={isAuthenticated ? `/${lang}/dashboard/reservations` : `/${lang}/auth/login`}
            variant="contained"
            sx={{ textTransform: 'none' }}
          >
            {t('My Reservations')}
          </Button>
          <Button
            component={RouterLink}
            href={lang === 'fr' ? '/fr/contact-us' : '/contact-us'}
            variant="outlined"
            color="inherit"
            sx={{ textTransform: 'none' }}
          >
            {t('contactUs')}
          </Button>
        </Stack>
      </Container>
    );
  }

  return (
    <Container

      maxWidth="false"



      sx={{



      pb: 6,

      paddingLeft: {xs: '8px', lg: '80px' },

      paddingRight: {xs: '8px', lg: '80px' },



      }}

    >
      {/* "Download Voucher" prints this page: on paper / PDF only the booking itself (the printout
          also had the site header, footer, map and buttons). */}
      <GlobalStyles
        styles={{
          '@media print': {
            'header, footer, .no-print, .MuiSnackbar-root': { display: 'none !important' },
            '.print-only': { display: 'block !important' },
            body: { background: '#fff !important' },
            // No "avoid page break" here: the whole summary is one card, which then jumped to
            // page 2 and left page 1 almost empty.
            '.MuiPaper-root': { boxShadow: 'none !important' },
            // Small boxes stay in one piece (the shop's contact box was cut across two pages)
            '.print-keep': { breakInside: 'avoid' },
            // Fits on one A4 page
            '@page': { size: 'A4', margin: '10mm' },
            html: { zoom: 0.8 },
          },
        }}
      />

      {/* Confirmation header (2026-12-01): booking number and what happens next, in 3 steps */}
      <Box
        sx={{
          mb: 5,
          mt: { xs: 2, md: 3 },
          p: { xs: 3, md: 5 },
          borderRadius: 4,
          textAlign: 'center',
          visibility: isLoading ? 'hidden' : 'visible',
          bgcolor: (theme) => alpha(theme.palette.success.main, 0.06),
          border: (theme) => `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
        }}
      >
        <Box
          className="no-print"
          sx={{
            width: 72,
            height: 72,
            mx: 'auto',
            mb: 2,
            borderRadius: '50%',
            bgcolor: 'success.main',
            color: 'common.white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: (theme) => `0 12px 28px -8px ${alpha(theme.palette.success.main, 0.6)}`,
          }}
        >
          <Iconify icon="eva:checkmark-fill" width={40} />
        </Box>
        <Typography component="h1" sx={{ fontWeight: 800, fontSize: { xs: 26, md: 36 }, lineHeight: 1.2, mb: 1 }}>
          {t('Reservation Confirmed!')}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 560, mx: 'auto', lineHeight: 1.6 }}>
          {t('Thank you for booking with RENTS.ma. Your booking summary is below, and we have emailed you a copy.')}
        </Typography>

        <Box
          className="no-print"
          sx={{
            mt: 4,
            display: 'grid',
            gap: { xs: 2, md: 3 },
            textAlign: 'left',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          }}
        >
          {[
            { icon: 'solar:letter-bold-duotone', title: t('thankYouStep1Title'), text: t('thankYouStep1Text'), done: true },
            // Activities, tours and services: a start and a meeting point, not a pickup
            { icon: 'solar:phone-calling-bold-duotone', title: t('thankYouStep2Title'), text: t(onSite ? 'thankYouStep2TextStart' : 'thankYouStep2Text') },
            { icon: 'solar:hand-money-bold-duotone', title: t(onSite ? 'thankYouStep3TitleStart' : 'thankYouStep3Title'), text: t(onSite ? 'thankYouStep3TextStart' : 'thankYouStep3Text') },
          ].map((step, index) => (
            <Stack key={step.title} direction="row" spacing={1.5} sx={{ p: 2, borderRadius: 2, bgcolor: 'background.paper' }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  flexShrink: 0,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: step.done ? 'common.white' : 'primary.main',
                  bgcolor: (theme) => (step.done ? theme.palette.success.main : alpha(theme.palette.primary.main, 0.1)),
                }}
              >
                <Iconify icon={step.done ? 'eva:checkmark-fill' : step.icon} width={22} />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ lineHeight: 1.4 }}>
                  {index + 1}. {step.title}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                  {step.text}
                </Typography>
              </Box>
            </Stack>
          ))}
        </Box>
      </Box>

      {/* Grid Content Layout */}
      <Box
        display="grid"
        gap={4}
        gridTemplateColumns={{
          xs: '1fr',
          md: '3fr 2fr',
        }}
        sx={{ alignItems: 'flex-start' }}
      >
        {/* Left Column: Summary */}
        {isLoading ? (
          <ThankYouSummarySkeleton />
        ) : (
          reservationData && <ThankYouSummary reservation={reservationData} />
        )}

        {/* Right Column: Interactive Location Map Card */}
        <Stack spacing={3} className="no-print">

          {thankyouData && (



              <Box sx={{ height: 360 }}>
                <Map offices={thankyouData?.data} />
              </Box>

          )}
        </Stack>
      </Box>

      {/* Action Buttons */}
      <Stack
        className="no-print"
        spacing={2}
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="center"
        sx={{ mt: 6 }}
      >
        <Button
          component={RouterLink}
          href={`/${lang}`}
          variant="outlined"
          size="large"
          color="inherit"
          startIcon={<Iconify icon="solar:alt-arrow-left-bold" />}
          sx={{ px: 4, borderRadius: 1.5, textTransform: 'none' }}
        >
          {t('Back Home')}
        </Button>

        {/* Pickup to return in the traveller's calendar (Google / Apple / Outlook) */}
        {reservationData?.attributes && (
          <AddToCalendar
            bookingId={reservationData.id}
            title={reservationData.attributes.title}
            start={reservationData.attributes.reservationstart}
            end={reservationData.attributes.reservationsend}
            company={reservationData.attributes.seller?.name}
            phone={reservationData.attributes.seller?.phone}
            address={reservationData.attributes.seller?.address}
            onSite={onSite}
          />
        )}

        {isAuthenticated ? (
          <Button
            component={RouterLink}
            href={`/${lang}/dashboard/reservations`}
            variant="contained"
            size="large"
            color="primary"
            startIcon={<Iconify icon="solar:document-text-bold-duotone" />}
            sx={{ px: 4, borderRadius: 1.5, textTransform: 'none' }}
          >
            {t('My Reservations')}
          </Button>
        ) : (
          <Button
            // Did nothing (no action). Opens the print dialog: print the voucher or save it as a PDF.
            onClick={() => window.print()}
            variant="contained"
            size="large"
            color="primary"
            startIcon={<Iconify icon="solar:download-bold-duotone" />}
            sx={{ px: 4, borderRadius: 1.5, textTransform: 'none' }}
          >
            {t('Download Voucher')}
          </Button>
        )}
      </Stack>
    </Container>
  );
}

ThankYouView.propTypes = {
  params: PropTypes.shape({
    checkout_id: PropTypes.string.isRequired,
  }).isRequired,
};
