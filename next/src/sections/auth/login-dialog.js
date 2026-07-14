'use client';

import { useContext, useState, useEffect } from "react";
import PropTypes from 'prop-types';

import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';

import { AuthContext } from 'src/context/AuthContextProvider';
import AuthService from 'src/services/auth-service';
import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useBoolean } from 'src/hooks/use-boolean';

import Iconify from 'src/components/iconify';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

// ----------------------------------------------------------------------

export default function LoginDialog({ open, onClose }) {
  const authContext = useContext(AuthContext);
  const { currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  const passwordShow = useBoolean();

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
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  // Reset local state errors and fields whenever the dialog re-opens or closes
  useEffect(() => {
    if (!open) {
      reset();
      setServerError("");
    }
  }, [open, reset]);

  const submitHandler = async (data) => {
    setServerError("");

    const myData = {
      data: {
        type: "token",
        attributes: {
          email: data.email.trim(),
          password: data.password,
        },
      },
    };

    try {
      const response = await AuthService.login(myData);
      authContext.login(response.access_token, response.refresh_token);

      // Successfully authenticated: clear out form and reload state
      reset();
      window.location.href = "/";
    } catch (err) {
      console.error("Dialog Login failed:", err);

      let errMsg = "Invalid credentials. Please try again.";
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
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {`Don’t have an account? `}
        <Link
          component={RouterLink}
          href={paths.register}
          variant="subtitle2"
          color="primary"
          onClick={onClose} // Closes modal when navigating to registration
        >
          Get started
        </Link>
      </Typography>
    </div>
  );

  const renderSocials = (
    <Stack direction="row" spacing={2} justifyContent="center">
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
      <Stack spacing={2.5} alignItems="flex-end">
        {serverError && (
          <Alert severity="error" sx={{ width: 1, textAlign: 'left' }}>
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
          onClick={onClose}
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
    <Dialog
      fullWidth
      maxWidth="xs"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          px: 1,
          py: 2,
        }
      }}
    >
      <DialogTitle sx={{ typography: 'h3', pb: 1 }}>Login</DialogTitle>

      <DialogContent sx={{ py: 1 }}>
        <Stack spacing={3}>
          {renderHead}

          {renderForm}

          <Divider>
            <Typography variant="body2" sx={{ color: 'text.disabled' }}>
              or continue with
            </Typography>
          </Divider>

          {renderSocials}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

LoginDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
