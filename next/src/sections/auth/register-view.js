'use client';

import { useContext, useState } from "react";
import PropTypes from 'prop-types';

import { AuthContext } from 'src/context/AuthContextProvider';
import AuthService from 'src/services/auth-service';
import { useRouter } from 'src/routes/hooks';
import { useTheme } from '@mui/material/styles';

import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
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

export default function RegisterView() {
  const authContext = useContext(AuthContext);
  const passwordShow = useBoolean();
  const theme = useTheme();
  const router = useRouter();

  const { currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  // Unified container for server-side responses
  const [serverError, setServerError] = useState("");

  const RegisterSchema = Yup.object().shape({
    fullName: Yup.string()
      .required('Full name is required')
      .min(3, 'Minimum 3 characters')
      .max(40, 'Maximum 40 characters'),
    email: Yup.string()
      .required('Email is required')
      .email('Please enter a valid email address'),
    password: Yup.string()
      .required('Password is required')
      .min(6, 'Password must be at least 6 characters'),
    confirmPassword: Yup.string()
      .required('Confirm password is required')
      .oneOf([Yup.ref('password')], "Passwords don't match"),
  });

  const defaultValues = {
    fullName: '',
    email: '',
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
    setServerError(""); // Clear out previous registration attempt errors

    const newUser = {
      name: data.fullName.trim(),
      email: data.email.trim(),
      password: data.password,
    };

    const myData = {
      data: {
        type: "users",
        attributes: {
          ...newUser,
          password_confirmation: newUser.password,
        },
      },
    };

    try {
      const response = await AuthService.register(myData);
      authContext.login(response.access_token);
      router.push(paths.verification);
    } catch (err) {
      console.error("Sign up failed:", err);

      // Fallback matching logic for multiple API responses
      let errMsg = "Email is already taken or registration failed.";
      if (err?.message) {
        errMsg = err.message;
      } else if (err?.errors?.[0]?.detail) {
        errMsg = err.errors[0].detail;
      }
      setServerError(errMsg);
    }
  };

  const renderHead = (
    <div>
      <Typography variant="h3" paragraph>
        Get Started
      </Typography>

      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {`Already have an account? `}
        <Link
          component={RouterLink}
          href={paths.login}
          variant="subtitle2"
          color="primary"
        >
          Login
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
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={2.5}>
        {serverError && (
          <Grid item xs={12}>
            <Alert severity="error" sx={{ width: 1 }}>
              {serverError}
            </Alert>
          </Grid>
        )}

        <Grid item xs={12} sm={6}>
          <RHFTextField name="fullName" label="Full Name" />
        </Grid>

        <Grid item xs={12} sm={6}>
          <RHFTextField name="email" label="Email address" />
        </Grid>

        <Grid item xs={12} sm={6}>
          <RHFTextField
            name="password"
            label="Password"
            type={passwordShow.value ? 'text' : 'password'}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={passwordShow.onToggle} edge="end" aria-label="toggle password visibility">
                    <Iconify icon={passwordShow.value ? 'carbon:view' : 'carbon:view-off'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <RHFTextField
            name="confirmPassword"
            label="Confirm Password"
            type={passwordShow.value ? 'text' : 'password'}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={passwordShow.onToggle} edge="end" aria-label="toggle password visibility">
                    <Iconify icon={passwordShow.value ? 'carbon:view' : 'carbon:view-off'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        <Grid item xs={12} sx={{ mt: 2 }}>
          <LoadingButton
            fullWidth
            color="primary"
            size="large"
            type="submit"
            variant="contained"
            loading={isSubmitting}
          >
            Register
          </LoadingButton>
        </Grid>

        <Grid item xs={12} sx={{ textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>
            {`I agree to `}
            <Link color="text.primary" href="#" underline="always">
              Terms of Service
            </Link>
            {` and `}
            <Link color="text.primary" href="#" underline="always">
              Privacy Policy.
            </Link>
          </Typography>
        </Grid>
      </Grid>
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
        maxWidth: 640,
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
