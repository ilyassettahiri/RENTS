'use client';

import { useState } from 'react';
import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import { useTheme } from '@mui/material/styles';

import AuthService from 'src/services/auth-service';
import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import Image from 'src/components/image';
import Iconify from 'src/components/iconify';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

// ----------------------------------------------------------------------

export default function ForgotPasswordView() {
  const theme = useTheme();
  const { currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  const [serverError, setServerError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const ForgotPasswordSchema = Yup.object().shape({
    email: Yup.string()
      .required('Email is required')
      .email('Please enter a valid email address'),
  });

  const methods = useForm({
    resolver: yupResolver(ForgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data) => {
    setServerError('');
    setIsSuccess(false);

    // SUCCESS: Consistently sending a flat payload with no JSON:API nesting wrapper
    const myData = {
      email: data.email.trim(),
    };

    try {
      await AuthService.forgotPassword(myData);
      setIsSuccess(true);
      reset(); // Only clear inputs upon successful submission
    } catch (err) {
      console.error('Forgot password submission error:', err);

      let errMsg = 'We could not process this request. Please verify your email and try again.';
      if (err?.message) {
        errMsg = err.message;
      } else if (err?.errors?.[0]?.detail) {
        errMsg = err.errors[0].detail;
      }
      setServerError(errMsg);
    }
  };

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
          alt="reset password illustration"
          src="/assets/icons/ic_lock_password.svg"
          sx={{ mb: 4, width: 96, height: 96, mx: 'auto' }}
        />

        <Typography variant="h3" paragraph>
          Forgot Your Password?
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
          Please enter the email address associated with your account and we will email you a link to reset your password.
        </Typography>

        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2.5}>
            {serverError && (
              <Alert severity="error" sx={{ width: 1, textAlign: 'left' }}>
                {serverError}
              </Alert>
            )}

            {isSuccess && (
              <Alert severity="success" sx={{ width: 1, textAlign: 'left' }}>
                A reset link has been sent to your email. Please check your inbox (and spam folder).
              </Alert>
            )}

            <RHFTextField name="email" placeholder="Email address" />

            <LoadingButton
              fullWidth
              size="large"
              color="primary"
              type="submit"
              variant="contained"
              loading={isSubmitting}
              sx={{ mt: 1.5 }}
            >
              Send Reset Link
            </LoadingButton>
          </Stack>
        </FormProvider>

        <Link
          component={RouterLink}
          href={paths.login}
          color="inherit"
          variant="subtitle2"
          sx={{
            mt: 4,
            mx: 'auto',
            alignItems: 'center',
            display: 'inline-flex',
            fontWeight: 'bold',
            textDecoration: 'none',
            '&:hover': {
              textDecoration: 'underline',
            },
          }}
        >
          <Iconify icon="carbon:chevron-left" width={16} sx={{ mr: 1 }} />
          Return to sign in
        </Link>
      </Stack>
    </Stack>
  );
}
