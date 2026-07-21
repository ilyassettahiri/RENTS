'use client';

import * as Yup from 'yup';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useState, useEffect, useMemo, useContext } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';

import CrudService from 'src/services/cruds-service';
import { useTranslate } from 'src/locales/use-locales';

import { paths as getPaths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { useBoolean } from 'src/hooks/use-boolean';

import { AuthContext } from 'src/context/AuthContextProvider';

import ShippingFormSkeleton from 'src/sections/checkout/shipping-form-skeleton';
import CheckOutSummarySkeleton from 'src/sections/checkout/check-out-summary-skeleton';
import FormProvider from 'src/components/hook-form';
import CheckOutSummary from './check-out-summary';
import CheckOutPaymentForm from './check-out-payment-form';
import CheckOutShippingForm from './check-out-shipping-form';

// ----------------------------------------------------------------------
// ⚡ PERFORMANCE WIN: Hoisted static variables prevent memory thrashing on re-renders
// ----------------------------------------------------------------------
const CheckoutSchema = Yup.object().shape({
  billingAddress: Yup.object().shape({
    name: Yup.string().required('First name is required'),
    lastName: Yup.string().required('Last name is required'),
    gender: Yup.string().required('Gender is required'),
    age: Yup.number()
      .typeError('Age must be a valid number')
      .required('Age is required')
      .positive('Age must be positive')
      .integer('Age must be an integer'),
    nationality: Yup.string().required('Nationality is required'),
    city: Yup.string().required('Current city in Morocco is required'),
    phoneNumber: Yup.string().required('Phone number is required'),
    email: Yup.string().required('Email is required').email('Email is invalid'),
    fullAddress: Yup.string().required('Moroccan stay name or drop-off location is required'),
  }),
});

const defaultValues = {
  billingAddress: {
    name: '',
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

// Helper function to calculate age from birthday string (e.g., '1995-06-12')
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

  // 1. Consume AuthContext state
  const { user, isAuthenticated } = useContext(AuthContext);

  const [departureDay, setDepartureDay] = useState(() => [getTodayDate(), getTodayDate()]);

  const { data: reservationData, isLoading, error: reservationError } = useQuery({
    queryKey: ['reservation', category, url],
    queryFn: async () => {
      try {
        return await CrudService.getCheckoutDetails(category, url);
      } catch (err) {
        console.error('Failed to fetch listing context:', err);
        throw err;
      }
    },
  });

  const memoizedReservationData = useMemo(() => {
    if (reservationError) {
      return { attributes: { title: '', price: 0, picture: '', category: '', url: '' } };
    }
    return reservationData?.data || null;
  }, [reservationData, reservationError]);

  useEffect(() => {
    const storedStartDate = sessionStorage.getItem('startDate');
    const storedEndDate = sessionStorage.getItem('endDate');
    if (storedStartDate && storedEndDate) {
      setDepartureDay([new Date(storedStartDate), new Date(storedEndDate)]);
    }
  }, []);

  const methods = useForm({
    resolver: yupResolver(CheckoutSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  // 2. Pre-fill form fields when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      // Extract attributes from JSON:API structure or direct object
      const attrs = user?.attributes || user || {};

      const fullName = attrs.name || '';


      const nameParts = fullName.trim().split(' ');
      const firstName = attrs.first_name || nameParts[0] || '';
      const lastName = attrs.last_name || nameParts.slice(1).join(' ') || '';
      const userAge = attrs.age || calculateAge(attrs.birthday);

      // Pass direct object to react-hook-form reset()
      reset({
        ...defaultValues,
        billingAddress: {
          name: firstName,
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

  const onSubmit = handleSubmit(async (formData) => {
    try {
      const payload = new FormData();

      // Append personal data fields
      Object.entries(formData.billingAddress).forEach(([key, value]) => {
        payload.append(key, value);
      });

      // Append target payment method rules dynamically
      payload.append('payment_method', formData.paymentMethods.methods);
      if (formData.paymentMethods.methods === 'creditcard') {
        Object.entries(formData.paymentMethods.card).forEach(([key, value]) => {
          payload.append(`card_${key}`, value);
        });
      }

      if (departureDay?.[0] && departureDay?.[1]) {
        const startDateString = departureDay[0].toISOString().split('T')[0];
        const endDateString = departureDay[1].toISOString().split('T')[0];

        payload.append('reservationstart', startDateString);
        payload.append('reservationsend', endDateString);
      }

      const response = await CrudService.createReservationFront(payload, category, url);
      const checkout_id = response.data.attributes.checkout_id;

      reset();
      router.push(`${paths.travel.orderCompleted}/${checkout_id}`);
    } catch (error) {
      console.error('Checkout submission processing failure:', error);
    }
  });



  return (
    <Container
      maxWidth={false}
      sx={{
        overflow: 'hidden',
        pt: 5,
        pb: { xs: 8, md: 15 },
        px: { xs: '8px', lg: '50px' },
      }}
    >
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={{ xs: 5, md: 8 }}>
          <Grid xs={12} md={7}>
            <Stack>
              {/* 3. Guest Login / Register Prompt Banner */}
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
                            `/en/auth/login?returnTo=${encodeURIComponent(
                              typeof window !== 'undefined' ? window.location.pathname : ''
                            )}`
                          )
                        }
                      >
                        {t('Login')}
                      </Button>
                      <Button
                        color="primary"
                        variant="contained"
                        size="small"
                        onClick={() =>
                          router.push(
                            `/en/auth/register?returnTo=${encodeURIComponent(
                              typeof window !== 'undefined' ? window.location.pathname : ''
                            )}`
                          )
                        }
                      >
                        {t('Register')}
                      </Button>
                    </Stack>
                  }
                  sx={{ mb: 3 }}
                >
                  {t('Have an account? Log in for faster checkout and instant order tracking.')}
                </Alert>
              )}

              <StepLabel title="Personal & Delivery Information" step="1" />

              {isLoading ? (
                <ShippingFormSkeleton />
              ) : (
                <CheckOutShippingForm
                  sameBilling={sameBilling.value}
                  onChangeSameBilling={sameBilling.onToggle}
                />
              )}


            </Stack>
          </Grid>

          <Grid xs={12} md={5}>
            {isLoading ? (
              <CheckOutSummarySkeleton category={category} />
            ) : (
              <CheckOutSummary
                tour={memoizedReservationData}
                departureDay={departureDay}
                isSubmitting={isSubmitting}
              />
            )}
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

function StepLabel({ step, title }) {
  return (
    <Stack direction="row" alignItems="center" sx={{ mb: 3, typography: 'h5' }}>
      <Box
        sx={{
          mr: 1.5,
          width: 28,
          height: 28,
          flexShrink: 0,
          display: 'flex',
          typography: 'h6',
          borderRadius: '50%',
          alignItems: 'center',
          bgcolor: 'primary.main',
          justifyContent: 'center',
          color: 'primary.contrastText',
        }}
      >
        {step}
      </Box>
      {title}
    </Stack>
  );
}

StepLabel.propTypes = {
  step: PropTypes.string,
  title: PropTypes.string,
};
