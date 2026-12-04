'use client';

import { useContext, useState } from 'react';
import PropTypes from 'prop-types';
import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';
import { alpha, useTheme } from '@mui/material/styles';

import { AuthContext } from 'src/context/AuthContextProvider';
import AuthService from 'src/services/auth-service';
import { useRouter } from 'src/routes/hooks';
import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useBoolean } from 'src/hooks/use-boolean';

import Iconify from 'src/components/iconify';
// Direct imports: the hook-form index also pulls the slider, code and radio fields (+ yup) into
// every page that shows a sign-in dialog or review form.
import FormProvider from 'src/components/hook-form/form-provider';
import RHFTextField from 'src/components/hook-form/rhf-text-field';
import { authErrorMessage } from 'src/utils/auth-error';

const SOCIAL_SIGN_IN = false;

// ----------------------------------------------------------------------

export default function RegisterView() {
  const authContext = useContext(AuthContext);
  const passwordShow = useBoolean();
  const theme = useTheme();
  const router = useRouter();

  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  const [serverError, setServerError] = useState('');

  // Schema mapping individual demographics
  const RegisterSchema = Yup.object().shape({
    firstName: Yup.string()
      .required('First name is required')
      .min(2, 'Minimum 2 characters')
      .max(30, 'Maximum 30 characters'),
    lastName: Yup.string()
      .required('Last name is required')
      .min(2, 'Minimum 2 characters')
      .max(30, 'Maximum 30 characters'),
    email: Yup.string()
      .required('Email is required')
      .email('Please enter a valid email address'),

    phoneNumber: Yup.string()
      // "00212 6…" is the same as "+212 6…": accept it.
      .transform((value) => (typeof value === 'string' ? value.trim().replace(/^00(?=\d)/, '+') : value))
      .required('Phone number is required')
      .matches(
        /^\+[\d\s()-]{7,20}$/,
        'Add your country code, e.g. +212 612 345 678'
      )
      .test('digit-count', 'Phone number must contain between 8 and 15 digits', (value) => {
        if (!value) return false;
        const digitsOnly = value.replace(/\D/g, '');
        return digitsOnly.length >= 8 && digitsOnly.length <= 15;
      }),

    nationality: Yup.string().required('Nationality is required'),
    age: Yup.number()
      // An empty field said "Age must be a number" instead of "Age is required" (as at checkout)
      .transform((value, original) => (original === '' || original === null ? undefined : value))
      .typeError('Age must be a number')
      .required('Age is required')
      .integer('Age must be an integer')
      .min(18, 'You must be at least 18 years old')
      .max(100, 'Please enter a valid age'),
    password: Yup.string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters'), // the server needs 8 (6-7 passed here, then failed)
    confirmPassword: Yup.string()
      .required('Confirm password is required')
      .oneOf([Yup.ref('password')], "Passwords don't match"),
  });

  const defaultValues = {
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    nationality: '',
    age: '',
    password: '',
    confirmPassword: '',
  };

  const methods = useForm({
    resolver: yupResolver(RegisterSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data) => {
    setServerError('');

    const fName = data.firstName.trim();
    const lName = data.lastName.trim();

    const myData = {
      name: `${fName} ${lName}`,
      first_name: fName,
      last_name: lName,
      email: data.email.trim(),
      phone_number: data.phoneNumber.trim(),
      nationality: data.nationality.trim(),
      age: Number(data.age),
      password: data.password,
      password_confirmation: data.confirmPassword,
    };

    try {
      const response = await AuthService.register(myData);
      authContext.login(response.access_token);
      // back to where the visitor was (checkout...), like the login page; rents.ma paths only
      const redirectTo = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('redirect') : null;
      router.push(redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//') ? redirectTo : `/${currentLang.value}`);
    } catch (err) {
      console.error('Sign up failed:', err);

      setServerError(authErrorMessage(err, 'Email is already taken or registration failed.'));
    }
  };

  const renderHead = (
    <Box sx={{ mb: 4, textAlign: 'center' }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 800, mb: 1 }}>
        {/* "Get started" reads "Créer un compte" in French ("Get Started" was "Commencer") */}
        {t('Get started')}
      </Typography>

      <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
        {t('Already have an account?')}{' '}
        <Link
          component={RouterLink}
          href={paths.login}
          variant="subtitle2"
          color="primary"
          sx={{ fontWeight: 700 }}
        >
          {t('Sign in')}
        </Link>
      </Typography>
    </Box>
  );

  const renderSocials = (
    <Stack direction="row" spacing={2} sx={{ width: 1 }}>
      <Button
        fullWidth
        size="large"
        color="inherit"
        variant="outlined"
        startIcon={<Iconify icon="logos:google-icon" width={20} />}
        sx={{
          py: 1.2,
          borderRadius: 2,
          borderColor: alpha(theme.palette.grey[500], 0.24),
          bgcolor: alpha(theme.palette.grey[500], 0.04),
          fontWeight: 600,
          '&:hover': {
            bgcolor: alpha(theme.palette.grey[500], 0.08),
            borderColor: alpha(theme.palette.grey[500], 0.36),
          },
        }}
      >
        Google
      </Button>

      <Button
        fullWidth
        size="large"
        color="inherit"
        variant="outlined"
        startIcon={<Iconify icon="carbon:logo-facebook" width={22} sx={{ color: '#1877F2' }} />}
        sx={{
          py: 1.2,
          borderRadius: 2,
          borderColor: alpha(theme.palette.grey[500], 0.24),
          bgcolor: alpha(theme.palette.grey[500], 0.04),
          fontWeight: 600,
          '&:hover': {
            bgcolor: alpha(theme.palette.grey[500], 0.08),
            borderColor: alpha(theme.palette.grey[500], 0.36),
          },
        }}
      >
        Facebook
      </Button>
    </Stack>
  );

  const renderForm = (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={2.5}>
        {serverError && (
          <Grid item xs={12}>
            <Alert severity="error" sx={{ borderRadius: 2, width: 1 }}>
              {t(serverError)}
            </Alert>
          </Grid>
        )}

        {/* Name Breakdown */}
        <Grid item xs={12} sm={6}>
          <RHFTextField name="firstName" label={t('First Name')} autoComplete="given-name" />
        </Grid>

        <Grid item xs={12} sm={6}>
          <RHFTextField name="lastName" label={t('Last Name')} autoComplete="family-name" />
        </Grid>

        {/* Contact Specifications */}
        <Grid item xs={12} sm={6}>
          <RHFTextField
          name="email"
          label={t('Email address')}
          autoComplete="email"
          inputProps={{ inputMode: 'email', autoCapitalize: 'none', spellCheck: false }}
        />
        </Grid>

        <Grid item xs={12} sm={6}>
          <RHFTextField name="phoneNumber" label={t('Phone Number')} type="tel" autoComplete="tel" />
        </Grid>

        {/* Identity & Demographics */}
        <Grid item xs={12} sm={6}>
          <RHFTextField name="nationality" label={t('Nationality')} />
        </Grid>

        <Grid item xs={12} sm={6}>
          <RHFTextField name="age" label={t('Age')} type="number" />
        </Grid>

        {/* Passwords */}
        <Grid item xs={12} sm={6}>
          <RHFTextField
            name="password"
            label={t('Password')}
            autoComplete="new-password"
            type={passwordShow.value ? 'text' : 'password'}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={passwordShow.onToggle} edge="end" aria-label={t('Toggle password visibility')}>
                    <Iconify icon={passwordShow.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <RHFTextField
            name="confirmPassword"
            label={t('Confirm Password')}
            autoComplete="new-password"
            type={passwordShow.value ? 'text' : 'password'}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={passwordShow.onToggle} edge="end" aria-label={t('Toggle password visibility')}>
                    <Iconify icon={passwordShow.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        <Grid item xs={12} sx={{ mt: 1 }}>
          <LoadingButton
            fullWidth
            color="primary"
            size="large"
            type="submit"
            variant="contained"
            loading={isSubmitting}
            sx={{
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 700,
              borderRadius: 2,
              boxShadow: theme.customShadows?.primary || 'none',
            }}
          >
            {t('Create Account')}
          </LoadingButton>
        </Grid>

        <Grid item xs={12} sx={{ textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            {t('By registering, I agree to the')}{' '}
            <Link
              component={RouterLink}
              href={paths.travel.termcondition}
              target="_blank"
              rel="noopener"
              color="text.primary"
              underline="always"
              sx={{ fontWeight: 600 }}
            >
              {t('Terms of Service')}
            </Link>{' '}
            {/* "and the": French needs "et la Politique..." ("and" alone gave "et Politique") */}
            {t('and the')}{' '}
            <Link
              component={RouterLink}
              href={paths.travel.privacy}
              target="_blank"
              rel="noopener"
              color="text.primary"
              underline="always"
              sx={{ fontWeight: 600 }}
            >
              {t('Privacy Policy')}
            </Link>
            .
          </Typography>
        </Grid>
      </Grid>
    </FormProvider>
  );

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, sm: 4 },
        width: 1,
        mx: 'auto',
        maxWidth: 600,
        borderRadius: 3,
        bgcolor: 'background.paper',
        border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
        boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.08)}`,
      }}
    >
      {renderHead}

      {renderForm}

      {/* Hidden until Google / Facebook sign-in exists: the buttons had no action (tapping them did
          nothing) and the API has no social sign-in. Set SOCIAL_SIGN_IN to true once it is built. */}
      {SOCIAL_SIGN_IN && (
        <>
          <Divider sx={{ my: 3, borderStyle: 'dashed' }}>
            <Typography variant="caption" sx={{ color: 'text.disabled', px: 1 }}>
              {t('OR CONTINUE WITH')}
            </Typography>
          </Divider>

          {renderSocials}
        </>
      )}
    </Paper>
  );
}
