'use client';

import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import AuthService from 'src/services/auth-service';
import { RouterLink } from 'src/routes/components';
import { paths as getPaths } from 'src/routes/paths';
import { useBoolean } from 'src/hooks/use-boolean';

import Iconify from 'src/components/iconify';
import Image from 'src/components/image';
// Direct imports: the hook-form index also pulls the slider, code and radio fields (+ yup) into
// every page that shows a sign-in dialog or review form.
import FormProvider from 'src/components/hook-form/form-provider';
import RHFTextField from 'src/components/hook-form/rhf-text-field';

// ----------------------------------------------------------------------

export default function PasswordResetView({ searchParams }) {
  const { token, email } = searchParams || {};

  const theme = useTheme();
  const { t, i18n } = useTranslation();
  // Was getPaths(t('en')), which is always 'en': French visitors were sent to the English login.
  const lang = i18n?.language?.startsWith('fr') ? 'fr' : 'en';
  const paths = useMemo(() => getPaths(lang), [lang]);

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
      .min(8, 'Password must be at least 8 characters') // the server needs 8 (6-7 passed here, then failed)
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

    const myData = {
      token,
      email: email.trim(),
      password: data.newPassword,
      password_confirmation: data.confirmNewPassword,
    };

    try {
      await AuthService.resetPassword(myData);
      setIsSuccess(true);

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

  const paperStyles = {
    p: { xs: 3, sm: 4 },
    width: 1,
    mx: 'auto',
    maxWidth: 460,
    borderRadius: 3,
    bgcolor: 'background.paper',
    border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
    boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.08)}`,
    textAlign: 'center',
  };

  // Render when security tokens are missing
  if (isParamsInvalid) {
    return (
      <Paper elevation={0} sx={paperStyles}>
        <Image
          alt="invalid or expired link"
          src="/assets/icons/ic_lock_password.svg"
          sx={{ mb: 3, width: 88, height: 88, mx: 'auto', filter: 'grayscale(1)' }}
        />

        <Typography variant="h4" component="h1" sx={{ fontWeight: 800, mb: 1 }}>
          {t('Invalid Link')}
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
          {t('This password reset link is missing vital details or has already been used. Please try requesting a new one.')}
        </Typography>

        <Button
          component={RouterLink}
          href={paths.forgotPassword}
          variant="contained"
          color="primary"
          fullWidth
          size="large"
          sx={{
            py: 1.5,
            fontSize: '1rem',
            fontWeight: 700,
            borderRadius: 2,
            boxShadow: theme.customShadows?.primary || 'none',
          }}
        >
          {t('Request New Link')}
        </Button>
      </Paper>
    );
  }

  const renderHead = (
    <Box sx={{ mb: 3, textAlign: 'center' }}>
      <Image
        alt="reset password icon"
        src="/assets/icons/ic_lock_password.svg"
        sx={{ mb: 3, width: 88, height: 88, mx: 'auto' }}
      />

      <Typography variant="h4" component="h1" sx={{ fontWeight: 800, mb: 1 }}>
        {t('Reset Your Password')}
      </Typography>

      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {t('Please enter your new password below to update your account access.')}
      </Typography>
    </Box>
  );

  return (
    <Paper elevation={0} sx={paperStyles}>
      {renderHead}

      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          {/* Hidden username so password managers save the new password with the right account */}
          <input
            type="email"
            name="username"
            autoComplete="username"
            value={email || ''}
            readOnly
            hidden
          />
        <Stack spacing={2.5}>

          {serverError && (
            <Alert severity="error" sx={{ borderRadius: 2, textAlign: 'left', width: 1 }}>
              {t(serverError)}
            </Alert>
          )}

          {isSuccess && (
            <Alert severity="success" sx={{ borderRadius: 2, textAlign: 'left', width: 1 }}>
              {t('Password reset successful! Redirecting you to sign in...')}
            </Alert>
          )}

          <RHFTextField
            name="newPassword"
            label={t('New Password')}
            autoComplete="new-password"
            type={passwordShow.value ? 'text' : 'password'}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    edge="end"
                    onClick={passwordShow.onToggle}
                    aria-label={t('Toggle password visibility')}
                  >
                    <Iconify icon={passwordShow.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <RHFTextField
            name="confirmNewPassword"
            label={t('Confirm New Password')}
            autoComplete="new-password"
            type={confirmPasswordShow.value ? 'text' : 'password'}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    edge="end"
                    onClick={confirmPasswordShow.onToggle}
                    aria-label={t('Toggle password visibility')}
                  >
                    <Iconify icon={confirmPasswordShow.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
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
            sx={{
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 700,
              borderRadius: 2,
              boxShadow: theme.customShadows?.primary || 'none',
            }}
          >
            {t('Reset Password')}
          </LoadingButton>
        </Stack>
      </FormProvider>

      <Box sx={{ mt: 3 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('Remembered your password?')}{' '}
          <Link
            component={RouterLink}
            href={paths.login}
            color="primary"
            sx={{
              fontWeight: 700,
              transition: theme.transitions.create('color'),
              '&:hover': { color: 'primary.dark' },
            }}
          >
            {t('Sign in')}
          </Link>
        </Typography>
      </Box>
    </Paper>
  );
}

PasswordResetView.propTypes = {
  searchParams: PropTypes.shape({
    token: PropTypes.string,
    email: PropTypes.string,
  }),
};
