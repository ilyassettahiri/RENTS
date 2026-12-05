'use client';

import * as Yup from 'yup';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useState, useEffect, useMemo, useContext } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import CrudService from 'src/services/cruds-service';
import { authErrorMessage } from 'src/utils/auth-error';
import { startsOnSite } from 'src/utils/price-display';
import { useTranslate } from 'src/locales/use-locales';

import { paths as getPaths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { useBoolean } from 'src/hooks/use-boolean';

import { AuthContext } from 'src/context/AuthContextProvider';

import ShippingFormSkeleton from 'src/sections/checkout/shipping-form-skeleton';
import CheckOutSummarySkeleton from 'src/sections/checkout/check-out-summary-skeleton';
import FormProvider from 'src/components/hook-form';
import Iconify from 'src/components/iconify';
import CheckOutSummary from './check-out-summary';
import CheckOutPaymentForm from './check-out-payment-form';
import CheckOutShippingForm from './check-out-shipping-form';

// ----------------------------------------------------------------------

// Hidden on screen, still read by screen readers
const PHONE_HIDDEN = {
  position: 'absolute',
  width: '1px', // '1px', not 1: in sx, 1 means 100%
  height: '1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
};

const CheckoutSchema = Yup.object().shape({
  billingAddress: Yup.object().shape({
    firstName: Yup.string().required('First name is required'),
    lastName: Yup.string().required('Last name is required'),
    // gender and city are optional (fewer fields at checkout; sellers don't need them)
    gender: Yup.string(),
    age: Yup.number()
      // An empty field said "Age must be a valid number" instead of "Age is required"
      .transform((value, original) => (original === '' || original === null ? undefined : value))
      .typeError('Age must be a valid number')
      .required('Age is required')
      .positive('Age must be positive')
      .integer('Age must be an integer'),
    nationality: Yup.string().required('Nationality is required'),
    city: Yup.string(),


    phoneNumber: Yup.string()
        // "00212 6…" is the same as "+212 6…": accept it instead of refusing the number. "+44 (0)7700…":
        // the "(0)" is dropped in international format (kept, the number became +4407700…, which
        // WhatsApp and phone links can't reach).
        .transform((value) =>
          typeof value === 'string' ? value.trim().replace(/^00(?=\d)/, '+').replace(/\(\s*0\s*\)/g, '') : value
        )
        .required('Phone number is required')
        .matches(
          /^\+[\d\s().-]{7,20}$/,
          'Add your country code, e.g. +212 612 345 678'
        )
        .test('digit-count', 'Phone number must contain between 8 and 15 digits', (value) => {
          if (!value) return false;
          const digitsOnly = value.replace(/\D/g, '');
          return digitsOnly.length >= 8 && digitsOnly.length <= 15;
        }),

    email: Yup.string().required('Email is required').email('Email is invalid'),
    fullAddress: Yup.string().required('Moroccan stay name or drop-off location is required'),
  }),
});

const defaultValues = {
  // filled by the summary when a promo code is accepted
  discountCode: '',
  billingAddress: {
    firstName: '',
    lastName: '',
    gender: '',
    age: '',
    nationality: '',
    city: '',
    fullAddress: '',
    email: '',
    phoneNumber: '',
  },
  paymentMethods: {
    methods: 'ondelivery',
    card: {
      cardNumber: '',
      cardHolder: '',
      expirationDate: '',
      ccv: '',
    },
  },
};

const getTodayDate = () => new Date();

const calculateAge = (birthday) => {
  if (!birthday) return '';
  const birthDate = new Date(birthday);
  if (Number.isNaN(birthDate.getTime())) return '';
  const ageDifMs = Date.now() - birthDate.getTime();
  const ageDate = new Date(ageDifMs);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

export default function CheckoutView({ params }) {
  const router = useRouter();
  const { category, url } = params;
  const { currentLang, t } = useTranslate();
  const paths = getPaths(currentLang.value);
  const sameBilling = useBoolean();

  const { user, isAuthenticated } = useContext(AuthContext);
  const [departureDay, setDepartureDay] = useState(() => [getTodayDate(), getTodayDate()]);
  // Dates come from the listing page (sessionStorage). Without them, checkout used today -> today
  // and the booking was refused only after the whole form was filled in.
  const [datesChosen, setDatesChosen] = useState(false);

  // State to store guest count retrieved from session
  const [guests, setGuests] = useState(1);

  const { data: reservationData, isLoading, error: reservationError, refetch } = useQuery({
    queryKey: ['reservation', category, url],
    queryFn: async () => {
      try {
        return await CrudService.getCheckoutDetails(category, url);
      } catch (err) {
        console.error('Failed to fetch listing context:', err);
        throw err;
      }
    },
    // A removed listing used to be retried 3 times (~10s of skeletons) before anything showed.
    retry: 1,
  });

  const memoizedReservationData = useMemo(() => {
    if (reservationError) {
      return { attributes: { title: '', price: 0, picture: '', category: '', url: '' } };
    }
    return reservationData?.data || null;
  }, [reservationData, reservationError]);

  // Read dates & guest count from sessionStorage
  useEffect(() => {
    const storedStartDate = sessionStorage.getItem('startDate');
    const storedEndDate = sessionStorage.getItem('endDate');
    const storedGuests = sessionStorage.getItem('guests');

    if (storedStartDate && storedEndDate) {
      setDepartureDay([new Date(storedStartDate), new Date(storedEndDate)]);
      setDatesChosen(true);
    }

    if (storedGuests) {
      const parsedGuests = parseInt(storedGuests, 10);
      if (!Number.isNaN(parsedGuests) && parsedGuests > 0) {
        setGuests(parsedGuests);
      }
    }
  }, []);

  const datesValid = Boolean(datesChosen && departureDay?.[0] && departureDay?.[1] && departureDay[1] > departureDay[0]);

  const methods = useForm({
    resolver: yupResolver(CheckoutSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (isAuthenticated && user) {
      const attrs = user?.attributes || user || {};
      const fullName = attrs.name || '';
      const nameParts = fullName.trim().split(' ');
      const firstName = attrs.first_name || nameParts[0] || '';
      const lastName = attrs.last_name || nameParts.slice(1).join(' ') || '';
      const userAge = attrs.age || calculateAge(attrs.birthday);

      reset({
        ...defaultValues,
        billingAddress: {
          firstName,
          lastName,
          email: attrs.email || '',
          phoneNumber: attrs.phone_number || attrs.phone || '',
          gender: attrs.gender || '',
          age: userAge !== '' ? userAge : '',
          nationality: attrs.nationality || attrs.country || '',
          city: attrs.city || '',
          fullAddress: attrs.address || '',
        },
      });
    }
  }, [user, isAuthenticated, reset]);


  const formatDateLocal = (date) => {
    if (!date || Number.isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };


  // Shown above the summary when the booking is refused (dates taken, invalid data, server error).
  // Before, errors were only logged to the console and the customer saw nothing happen.
  const [submitError, setSubmitError] = useState('');

  const onSubmit = handleSubmit(async (formData) => {
    setSubmitError('');
    try {
      const payload = new FormData();

      Object.entries(formData.billingAddress).forEach(([key, value]) => {
        payload.append(key, value);
      });

      payload.append('payment_method', formData.paymentMethods.methods);
      if (formData.paymentMethods.methods === 'creditcard') {
        Object.entries(formData.paymentMethods.card).forEach(([key, value]) => {
          payload.append(`card_${key}`, value);
        });
      }

      if (departureDay?.[0] && departureDay?.[1]) {
        // ✅ FIX: Use local date formatting instead of .toISOString()
        const startDateString = formatDateLocal(departureDay[0]);
        const endDateString = formatDateLocal(departureDay[1]);

        payload.append('reservationstart', startDateString);
        payload.append('reservationsend', endDateString);
      }

      payload.append('guests', guests);
      if (formData.discountCode) {
        payload.append('discount_code', formData.discountCode);
      }
      // The customer's emails are sent in the language of the site they booked on
      payload.append('locale', currentLang.value === 'fr' ? 'fr' : 'en');

      const response = await CrudService.createReservationFront(payload, category, url);
      const checkout_id = response.data.attributes.checkout_id;

      reset();
      router.push(`${paths.travel.orderCompleted}/${checkout_id}`);
    } catch (error) {
      console.error('Checkout submission processing failure:', error);
      let message = t('Your booking could not be completed. Please check your details and try again.');
      if (error?.code === 'dates_unavailable') {
        message = t('These dates are no longer available for this listing. Please choose other dates.');
      } else if (error?.code === 'listing_unavailable') {
        // The seller paused the listing: said "check your details", as if the form were wrong
        message = t('This listing is currently unavailable.');
      } else if (error?.code === 'dates_invalid') {
        message = t(error.message || 'These dates are no longer available for this listing. Please choose other dates.');
      } else if (error?.code === 'discount_invalid') {
        message = t(error.message || 'This code could not be applied.');
      } else if (error?.httpStatus === 422 || error?.httpStatus === 429 || error?.httpStatus >= 500) {
        // The server's own reason (a field it refused, already in the visitor's language), "too many
        // attempts" or "our side": all were shown as "check your details"
        message = t(authErrorMessage(error, 'Your booking could not be completed. Please check your details and try again.'));
      }
      setSubmitError(message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  // Listing removed or link broken: say so instead of an empty "$0 / day" checkout.
  if (reservationError) {
    return (
      <Container sx={{ pt: { xs: 6, md: 10 }, pb: { xs: 10, md: 15 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            maxWidth: 560,
            mx: 'auto',
            textAlign: 'center',
            borderRadius: 3,
            border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.16)}`,
          }}
        >
          <Typography variant="h5" component="h1" sx={{ mb: 1.5 }}>
            {t('This rental is not available')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
            {t('It may have been removed, or the link may be incomplete. You can try again or browse other rentals.')}
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            justifyContent="center"
            sx={{ '& .MuiButton-root': { textTransform: 'none' } }}
          >
            <Button variant="contained" size="large" href={`/${currentLang.value}`}>
              {t('Browse rentals')}
            </Button>
            <Button variant="outlined" size="large" onClick={() => refetch()}>
              {t('Try again')}
            </Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container
      maxWidth={false}
      sx={{
        overflow: 'clip', // clip, not hidden: hidden stopped the summary staying in view (sticky)
        pt: 5,
        pb: { xs: 8, md: 15 },
        px: { xs: '8px', lg: '50px' },
      }}
    >
      {/* Visible heading and progress (it was a screen-reader-only heading): where the traveller is
          and that nothing is paid online */}
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <Typography component="h1" sx={{ fontWeight: 800, fontSize: { xs: 26, md: 34 }, lineHeight: 1.2, mb: 1 }}>
          {t('Complete your booking')}
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'text.secondary', mb: 2.5 }}>
          <Iconify icon="solar:shield-check-bold" width={18} sx={{ color: 'success.main', flexShrink: 0 }} />
          <Typography variant="body2" sx={{ lineHeight: 1.5 }}>{t(startsOnSite(category) ? 'Nothing to pay online: you pay the company on site.' : 'Nothing to pay online: you pay the company at pickup.')}</Typography>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 1.5 }} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
          {[t('Choose dates'), t('Your details'), t('Confirmation')].map((label, index) => {
            // "Choose dates" showed a check mark even when the traveller arrived without dates
            // (the summary then asks for them): the steps follow the real state.
            const done = datesValid && index === 0;
            const active = datesValid ? index === 1 : index === 0;
            return (
              <Stack key={label} direction="row" alignItems="center" spacing={{ xs: 1, sm: 1.5 }}>
                {index > 0 && <Box sx={{ width: { xs: 16, sm: 32 }, height: 2, borderRadius: 1, bgcolor: done || active ? 'primary.main' : 'divider' }} />}
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <Box
                    sx={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      fontWeight: 800,
                      color: done || active ? 'common.white' : 'text.disabled',
                      bgcolor: done || active ? 'primary.main' : 'action.hover',
                    }}
                  >
                    {done ? <Iconify icon="eva:checkmark-fill" width={14} /> : index + 1}
                  </Box>
                  {/* Phones: only the current step is named (the three labels wrapped onto two lines,
                      the second starting with a dash); the others stay for screen readers. */}
                  <Typography
                    variant="body2"
                    sx={{
                      lineHeight: 1.4,
                      fontWeight: active ? 700 : 500,
                      color: active ? 'text.primary' : 'text.secondary',
                      ...(!active && { '@media (max-width: 599.95px)': PHONE_HIDDEN }),
                    }}
                  >
                    {label}
                  </Typography>
                </Stack>
              </Stack>
            );
          })}
        </Stack>
      </Box>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={{ xs: 4, md: 5 }}>
          <Grid xs={12} md={7}>
            <Stack spacing={4}>
              {!isAuthenticated && (
                <Alert
                  severity="info"
                  action={
                    <Stack direction="row" spacing={1}>
                      <Button
                        color="inherit"
                        size="small"
                        onClick={() =>
                          router.push(
                            // back to this checkout after signing in (it was always /en and used
                            // returnTo, which the login page ignores: guests landed on the home page)
                            `/${currentLang.value}/auth/login?redirect=${encodeURIComponent(
                              typeof window !== 'undefined' ? window.location.pathname : ''
                            )}`
                          )
                        }
                        sx={{ fontWeight: 700 }}
                      >
                        {t('Login')}
                      </Button>
                      <Button
                        color="primary"
                        variant="contained"
                        size="small"
                        onClick={() =>
                          router.push(
                            `/${currentLang.value}/auth/register?redirect=${encodeURIComponent(
                              typeof window !== 'undefined' ? window.location.pathname : ''
                            )}`
                          )
                        }
                        sx={{ borderRadius: 1.5, fontWeight: 700 }}
                      >
                        {t('Register')}
                      </Button>
                    </Stack>
                  }
                  // Phones: the buttons go under the text (they squeezed it into a narrow column)
                  sx={{
                    borderRadius: 2,
                    flexWrap: 'wrap',
                    '& .MuiAlert-message': { flex: '1 1 180px', lineHeight: 1.5 },
                    '& .MuiAlert-action': { ml: 'auto', pl: 1 },
                  }}
                >
                  {t('Have an account? Log in for faster checkout.')}
                </Alert>
              )}

              {/* Step 1: Personal & Delivery */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3.5 },
                  borderRadius: 3,
                  border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.16)}`,
                  boxShadow: (theme) => `0 4px 20px ${alpha(theme.palette.common.black, 0.04)}`,
                }}
              >
                {/* Icons, not numbers: the cards were numbered 1 and 2 under the progress bar, whose step 1 is
                    "Choose dates", so the page showed two different steps 1 */}
                <StepLabel title={t('Personal & Delivery Information')} icon="solar:user-bold" />
                {isLoading ? (
                  <ShippingFormSkeleton />
                ) : (
                  <CheckOutShippingForm
                    sameBilling={sameBilling.value}
                    onChangeSameBilling={sameBilling.onToggle}
                  />
                )}
              </Paper>

              {/* Step 2: Payment Method */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3.5 },
                  borderRadius: 3,
                  border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.16)}`,
                  boxShadow: (theme) => `0 4px 20px ${alpha(theme.palette.common.black, 0.04)}`,
                }}
              >
                <StepLabel title={t('Payment Method')} icon="solar:wallet-bold" />
                <CheckOutPaymentForm start={startsOnSite(category)} />
              </Paper>
            </Stack>
          </Grid>

          {/* Sidebar Summary */}
          <Grid xs={12} md={5}>
            <Box sx={{ position: { md: 'sticky' }, top: { md: 96 } }}>
              {submitError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {submitError}
                </Alert>
              )}
              {isLoading ? (
                <CheckOutSummarySkeleton category={category} />
              ) : (
                <CheckOutSummary
                  tour={memoizedReservationData}
                  departureDay={departureDay}
                  datesValid={datesValid}
                  guests={guests}
                  isSubmitting={isSubmitting}
                />
              )}
            </Box>
          </Grid>
        </Grid>
      </FormProvider>
    </Container>
  );
}

CheckoutView.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};

function StepLabel({ icon, title }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 3 }}>
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          typography: 'subtitle2',
          fontWeight: 800,
          boxShadow: (theme) => `0 4px 10px ${alpha(theme.palette.primary.main, 0.3)}`,
        }}
      >
        <Iconify icon={icon} width={18} />
      </Box>
      <Typography variant="h6" component="h2" sx={{ fontWeight: 800, lineHeight: 1.35 }}>
        {title}
      </Typography>
    </Stack>
  );
}

StepLabel.propTypes = {
  icon: PropTypes.string,
  title: PropTypes.string,
};
