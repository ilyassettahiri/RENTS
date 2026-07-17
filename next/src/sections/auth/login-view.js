'use client';

import { useContext, useState } from "react";
import PropTypes from 'prop-types';

import { AuthContext } from 'src/context/AuthContextProvider';
import AuthService from 'src/services/auth-service';
import { useTheme } from '@mui/material/styles';

import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';

import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useBoolean } from 'src/hooks/use-boolean';

import Iconify from 'src/components/iconify';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

// ----------------------------------------------------------------------

export default function LoginView() {
  const authContext = useContext(AuthContext);
  const theme = useTheme();
  const { currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  const passwordShow = useBoolean();

  // Server error container
  const [serverError, setServerError] = useState("");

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
    setServerError(""); // Clear out old server-side alerts

    const myData = {
      email: data.email.trim(),
      password: data.password,
    };

    try {
      const response = await AuthService.login(myData);
      authContext.login(response.access_token, response.refresh_token);

      // 1. Read URL search parameters directly from window
      const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const redirectTo = searchParams ? searchParams.get('redirect') : null;

      // 2. Safe Redirect Logic
      if (redirectTo) {
        // Send user directly back to the payment / detail page they were kicked from
        window.location.href = redirectTo;
      } else {
        // Fallback: Send user directly to their localized dashboard (e.g. /en/dashboard or /fr/dashboard)
        const locale = currentLang.value === 'fr' ? 'fr' : 'en';
        window.location.href = `/${locale}/dashboard`;
      }
    } catch (err) {
      console.error("Login attempt failed:", err);

      let errMsg = "An unexpected error occurred. Please try again.";
      if (err?.message) {
        errMsg = err.message;
      } else if (err?.errors?.[0]?.detail) {
        errMsg = err.errors[0].detail;
      } else if (typeof err === "string") {
        errMsg = err;
      }
      setServerError(errMsg);
    }
  };

  const renderHead = (
    <div>
      <Typography variant="h3" paragraph>
        Login
      </Typography>

      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {`Don’t have an account? `}
        <Link
          component={RouterLink}
          href={paths.register}
          variant="subtitle2"
          color="primary"
        >
          Get started
        </Link>
      </Typography>
    </div>
  );

  const renderSocials = (
    <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: -1 }}>
      <Button size="large" color="primary" variant="outlined" fullWidth>
        <Iconify icon="logos:google-icon" width={24} />
      </Button>

      <Button size="large" color="primary" variant="outlined" fullWidth>
        <Iconify icon="carbon:logo-facebook" width={24} sx={{ color: '#1877F2' }} />
      </Button>
    </Stack>
  );

  const renderForm = (
    <FormProvider methods={methods} onSubmit={handleSubmit(submitHandler)}>
      <Stack spacing={3} alignItems="flex-end">
        {serverError && (
          <Alert severity="error" sx={{ width: 1 }}>
            {serverError}
          </Alert>
        )}

        <RHFTextField name="email" label="Email address" />

        <RHFTextField
          name="password"
          label="Password"
          type={passwordShow.value ? 'text' : 'password'}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={passwordShow.onToggle} edge="end" aria-label="Toggle password visibility">
                  <Iconify icon={passwordShow.value ? 'carbon:view' : 'carbon:view-off'} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Link
          component={RouterLink}
          href={paths.forgotPassword}
          variant="body2"
          underline="always"
          color="text.secondary"
        >
          Forgot password?
        </Link>

        <LoadingButton
          fullWidth
          color="primary"
          size="large"
          type="submit"
          variant="contained"
          loading={isSubmitting}
        >
          Login
        </LoadingButton>
      </Stack>
    </FormProvider>
  );

  return (
    <Stack
      spacing={4}
      sx={{
        p: 4,
        width: 1,
        mx: 'auto',
        flexShrink: 0,
        maxWidth: 480,
        borderRadius: 2,
        bgcolor: 'background.default',
        boxShadow: theme.customShadows.z24,
        textAlign: { xs: 'center', md: 'left' },
      }}
    >
      {renderHead}

      {renderForm}

      <Divider>
        <Typography variant="body2" sx={{ color: 'text.disabled' }}>
          or continue with
        </Typography>
      </Divider>

      {renderSocials}
    </Stack>
  );
}
