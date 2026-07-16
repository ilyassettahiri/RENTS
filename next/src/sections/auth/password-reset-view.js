'use client';

import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';

import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import AuthService from 'src/services/auth-service';
import { RouterLink } from 'src/routes/components';
import { paths as getPaths } from 'src/routes/paths';
import { useBoolean } from 'src/hooks/use-boolean';

import Iconify from 'src/components/iconify';
import Image from 'src/components/image';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

// ----------------------------------------------------------------------

export default function PasswordResetView({ searchParams }) {
  const { token, email } = searchParams || {};

  const theme = useTheme();
  const { t } = useTranslation();
  const paths = useMemo(() => getPaths(t('en')), [t]);

  const passwordShow = useBoolean();
  const confirmPasswordShow = useBoolean();

  const [serverError, setServerError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Safeguard against missing URL parameters
  const isParamsInvalid = !token || !email;

  // Validation Schema
  const ResetPasswordSchema = Yup.object().shape({
    newPassword: Yup.string()
      .required('New password is required')
      .min(6, 'Password must be at least 6 characters')
      .max(255, 'Password cannot exceed 255 characters'),
    confirmNewPassword: Yup.string()
      .required('Confirm password is required')
      .oneOf([Yup.ref('newPassword')], 'Passwords must match'),
  });

  const methods = useForm({
    resolver: yupResolver(ResetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data) => {
    setServerError('');
    setIsSuccess(false);

    // SUCCESS: Consistently sending a flat payload matching Laravel expectations
    const myData = {
      token,
      email: email.trim(),
      password: data.newPassword,
      password_confirmation: data.confirmNewPassword,
    };

    try {
      await AuthService.resetPassword(myData);
      setIsSuccess(true);

      // Brief delay so the user sees the success message before redirecting
      setTimeout(() => {
        window.location.href = paths.login;
      }, 1500);
    } catch (err) {
      console.error('Error resetting password:', err);
      let errMsg = 'The password reset link is invalid or has expired.';
      if (err?.message) {
        errMsg = err.message;
      } else if (err?.errors?.[0]?.detail) {
        errMsg = err.errors[0].detail;
      }
      setServerError(errMsg);
    }
  };

  // Render when security tokens are missing
  if (isParamsInvalid) {
    return (
      <Stack
        spacing={4}
        sx={{
          p: 4,
          width: 1,
          mx: 'auto',
          maxWidth: 480,
          borderRadius: 2,
          bgcolor: 'background.default',
          boxShadow: theme.customShadows.z24,
          textAlign: 'center',
        }}
      >
        <Image
          alt="invalid or expired link"
          src="/assets/icons/ic_lock_password.svg"
          sx={{ mb: 2, width: 96, height: 96, mx: 'auto', filter: 'grayscale(1)' }}
        />
        <Typography variant="h4">{t('Invalid Link')}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          This password reset link is missing vital details or has already been used. Please try requesting a new one.
        </Typography>
        <Button
          component={RouterLink}
          href={paths.forgotPassword}
          variant="contained"
          color="primary"
          fullWidth
        >
          Request New Link
        </Button>
      </Stack>
    );
  }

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
        textAlign: 'center',
      }}
    >
      <Stack sx={{ textAlign: 'center' }}>
        <Image
          alt="reset password icon"
          src="/assets/icons/ic_lock_password.svg"
          sx={{ mb: 4, width: 96, height: 96, mx: 'auto' }}
        />

        <Typography variant="h3" paragraph>
          Reset Your Password
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
          Please enter your new password below to reset your account password.
        </Typography>

        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={3}>
            {serverError && (
              <Alert severity="error" sx={{ width: 1, textAlign: 'left' }}>
                {serverError}
              </Alert>
            )}

            {isSuccess && (
              <Alert severity="success" sx={{ width: 1, textAlign: 'left' }}>
                Password reset successful! Redirecting you to login...
              </Alert>
            )}

            <RHFTextField
              name="newPassword"
              label="New Password"
              type={passwordShow.value ? 'text' : 'password'}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      onClick={passwordShow.onToggle}
                      aria-label="Toggle password visibility"
                    >
                      <Iconify icon={passwordShow.value ? 'carbon:view' : 'carbon:view-off'} />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <RHFTextField
              name="confirmNewPassword"
              label="Confirm New Password"
              type={confirmPasswordShow.value ? 'text' : 'password'}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      onClick={confirmPasswordShow.onToggle}
                      aria-label="Toggle password visibility"
                    >
                      <Iconify icon={confirmPasswordShow.value ? 'carbon:view' : 'carbon:view-off'} />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <LoadingButton
              fullWidth
              size="large"
              type="submit"
              variant="contained"
              loading={isSubmitting}
              disabled={isSuccess}
            >
              Reset Password
            </LoadingButton>
          </Stack>
        </FormProvider>

        <Typography variant="body2" sx={{ mt: 3 }}>
          Remembered your password?{' '}
          <Link component={RouterLink} href={paths.login} color="primary" sx={{ fontWeight: 'bold' }}>
            Login
          </Link>
        </Typography>
      </Stack>
    </Stack>
  );
}

PasswordResetView.propTypes = {
  searchParams: PropTypes.shape({
    token: PropTypes.string,
    email: PropTypes.string,
  }),
};
