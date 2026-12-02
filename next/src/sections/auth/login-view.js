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
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';
import { alpha, useTheme } from '@mui/material/styles';

import { AuthContext } from 'src/context/AuthContextProvider';
import AuthService from 'src/services/auth-service';
import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useBoolean } from 'src/hooks/use-boolean';

import Iconify from 'src/components/iconify';
// Direct imports: the hook-form index also pulls the slider, code and radio fields (+ yup) into
// every page that shows a sign-in dialog or review form.
import FormProvider from 'src/components/hook-form/form-provider';
import RHFTextField from 'src/components/hook-form/rhf-text-field';

const SOCIAL_SIGN_IN = false;

// ----------------------------------------------------------------------

export default function LoginView() {
  const authContext = useContext(AuthContext);
  const theme = useTheme();
  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  const passwordShow = useBoolean();

  const [serverError, setServerError] = useState('');

  const LoginSchema = Yup.object().shape({
    email: Yup.string()
      .required('Email is required')
      .email('Please enter a valid email address'),
    password: Yup.string()
      .required('Password is required')
      .min(6, 'Password must be at least 6 characters'),
  });

  const defaultValues = {
    email: '',
    password: '',
  };

  const methods = useForm({
    resolver: yupResolver(LoginSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const submitHandler = async (data) => {
    setServerError('');

    const myData = {
      email: data.email.trim(),
      password: data.password,
    };

    try {
      const response = await AuthService.login(myData);
      authContext.login(response.access_token, response.refresh_token);

      const searchParams =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const redirectTo = searchParams ? searchParams.get('redirect') : null;

      // Only addresses on rents.ma ("/fr/..."): any URL was accepted, so a crafted link could send
      // a customer from the real login page to another site.
      if (redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')) {
        window.location.href = redirectTo;
      } else {
        const locale = currentLang.value === 'fr' ? 'fr' : 'en';
        window.location.href = `/${locale}`;
      }
    } catch (err) {
      console.error('Login attempt failed:', err);

      let errMsg = 'An unexpected error occurred. Please try again.';
      if (err?.message) {
        errMsg = err.message;
      } else if (err?.errors?.[0]?.detail) {
        errMsg = err.errors[0].detail;
      } else if (typeof err === 'string') {
        errMsg = err;
      }
      setServerError(errMsg);
    }
  };

  const renderHead = (
    <Box sx={{ mb: 4, textAlign: 'center' }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        {t('Welcome back')}
      </Typography>

      <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
        {t('Don’t have an account?')}{' '}
        <Link
          component={RouterLink}
          href={paths.register}
          variant="subtitle2"
          color="primary"
          sx={{ fontWeight: 700 }}
        >
          {t('Get started')}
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
    <FormProvider methods={methods} onSubmit={handleSubmit(submitHandler)}>
      <Stack spacing={2.5}>
        {serverError && (
          <Alert severity="error" sx={{ borderRadius: 2, width: 1 }}>
            {t(serverError)}
          </Alert>
        )}

        <RHFTextField
          name="email"
          label={t('Email address')}
          autoComplete="email"
          inputProps={{ inputMode: 'email', autoCapitalize: 'none', spellCheck: false }}
        />

        <Stack spacing={1}>
          <RHFTextField
            name="password"
            label={t('Password')}
            autoComplete="current-password"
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

          <Box sx={{ textAlign: 'right' }}>
            <Link
              component={RouterLink}
              href={paths.forgotPassword}
              variant="body2"
              color="text.secondary"
              sx={{
                fontWeight: 600,
                transition: theme.transitions.create('color'),
                '&:hover': { color: 'primary.main' },
              }}
            >
              {t('Forgot password?')}
            </Link>
          </Box>
        </Stack>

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
          {t('Sign In')}
        </LoadingButton>

        {/* Customers who booked without an account have one under their booking email, but never
            chose a password: point them to "Forgot password?" */}
        <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center', display: 'block' }}>
          {t('Booked as a guest? Your account uses the email of your booking.')}{' '}
          <Link component={RouterLink} href={paths.forgotPassword} variant="caption" sx={{ fontWeight: 700 }}>
            {t('Set your password')}
          </Link>
        </Typography>
      </Stack>
    </FormProvider>
  );

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, sm: 4 },
        width: 1,
        mx: 'auto',
        maxWidth: 460,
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
