'use client';

import { useState } from 'react';
import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import { alpha, useTheme } from '@mui/material/styles';

import AuthService from 'src/services/auth-service';
import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import Image from 'src/components/image';
import Iconify from 'src/components/iconify';
// Direct imports: the hook-form index also pulls the slider, code and radio fields (+ yup) into
// every page that shows a sign-in dialog or review form.
import FormProvider from 'src/components/hook-form/form-provider';
import RHFTextField from 'src/components/hook-form/rhf-text-field';

// ----------------------------------------------------------------------

export default function ForgotPasswordView() {
  const theme = useTheme();
  const { t, currentLang } = useTranslate();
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

    const myData = {
      email: data.email.trim(),
    };

    try {
      await AuthService.forgotPassword(myData);
      setIsSuccess(true);
      reset();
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

  const renderHead = (
    <Box sx={{ mb: 3, textAlign: 'center' }}>
      <Image
        alt="reset password illustration"
        src="/assets/icons/ic_lock_password.svg"
        sx={{ mb: 3, width: 88, height: 88, mx: 'auto' }}
      />

      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        {t('Forgot Your Password?')}
      </Typography>

      <Typography variant="body2" sx={{ color: 'text.secondary', px: { xs: 0, sm: 1 } }}>
        {t('Enter the email address associated with your account and we’ll send you a link to reset your password.')}
      </Typography>
    </Box>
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
        textAlign: 'center',
      }}
    >
      {renderHead}

      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2.5}>
          {serverError && (
            <Alert severity="error" sx={{ borderRadius: 2, textAlign: 'left', width: 1 }}>
              {t(serverError)}
            </Alert>
          )}

          {isSuccess && (
            <Alert severity="success" sx={{ borderRadius: 2, textAlign: 'left', width: 1 }}>
              {t('A reset link has been sent to your email. Please check your inbox (and spam folder).')}
            </Alert>
          )}

          <RHFTextField
          name="email"
          label={t('Email address')}
          autoComplete="email"
          inputProps={{ inputMode: 'email', autoCapitalize: 'none', spellCheck: false }}
        />

          <LoadingButton
            fullWidth
            size="large"
            color="primary"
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
            {t('Send Reset Link')}
          </LoadingButton>
        </Stack>
      </FormProvider>

      <Box sx={{ mt: 3 }}>
        <Link
          component={RouterLink}
          href={paths.login}
          color="inherit"
          variant="subtitle2"
          sx={{
            alignItems: 'center',
            display: 'inline-flex',
            fontWeight: 700,
            textDecoration: 'none',
            transition: theme.transitions.create('color'),
            '&:hover': {
              color: 'primary.main',
            },
          }}
        >
          <Iconify icon="solar:alt-arrow-left-bold" width={18} sx={{ mr: 0.75 }} />
          {t('Return to sign in')}
        </Link>
      </Box>
    </Paper>
  );
}
