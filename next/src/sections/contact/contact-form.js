'use client';

import * as Yup from 'yup';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import { alpha, useTheme } from '@mui/material/styles';

import CrudService from 'src/services/cruds-service';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

const urlPattern = /(https?:\/\/[^\s]+)/;

const ElearningContactSchema = Yup.object().shape({
  fullName: Yup.string()
    .required('Full name is required')
    .max(255, 'Full name cannot exceed 255 characters')
    .test('no-url', 'Full name cannot contain a URL', (value) => !urlPattern.test(value)),
  email: Yup.string()
    .required('Email is required')
    .email('That is not a valid email address')
    .max(255, 'Email cannot exceed 255 characters'),
  subject: Yup.string()
    .required('Subject is required')
    .max(255, 'Subject cannot exceed 255 characters')
    .test('no-url', 'Subject cannot contain a URL', (value) => !urlPattern.test(value)),
  message: Yup.string()
    .required('Message is required')
    .max(1000, 'Message cannot exceed 1000 characters')
    .test('no-url', 'Message cannot contain a URL', (value) => !urlPattern.test(value)),
});

const defaultValues = {
  fullName: '',
  subject: '',
  email: '',
  message: '',
};

export default function ContactForm() {
  const theme = useTheme();
  const [successMessage, setSuccessMessage] = useState('');
  // a failed send used to show nothing (the visitor could think the message went through)
  const [errorMessage, setErrorMessage] = useState('');

  const methods = useForm({
    resolver: yupResolver(ElearningContactSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      const payload = {
        data: {
          type: 'contacts',
          attributes: {
            fullName: data.fullName,
            email: data.email,
            subject: data.subject,
            message: data.message,
          },
        },
      };

      setErrorMessage('');
      await CrudService.createContact(payload);
      reset();
      setSuccessMessage('Thank you for reaching out! Your message has been sent successfully.');
      setTimeout(() => setSuccessMessage(''), 8000);
    } catch (error) {
      const fieldError = error?.errors ? Object.values(error.errors).flat()[0] : null;
      setErrorMessage(
        fieldError?.detail || (typeof fieldError === 'string' ? fieldError : null) ||
          'Your message could not be sent. Please try again in a moment.'
      );
    }
  });

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 3, md: 5 },
        mb: 6,
        borderRadius: 3,
        border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
        boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.04)}`,
        bgcolor: 'background.paper',
      }}
    >
      <Grid container spacing={4} justifyContent="center">
        <Grid xs={12} md={10} lg={8}>
          <Stack spacing={1.5} sx={{ mb: 4, textAlign: 'center' }}>
            <Typography component="h1" variant="h3" sx={{ fontWeight: 800 }}>
              Get in Touch with Us
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>
              Have questions or feedback? We&apos;re here to help you move forward.
            </Typography>
          </Stack>

          {errorMessage && (
            <Alert severity="error" variant="soft" onClose={() => setErrorMessage('')} sx={{ mb: 4, borderRadius: 2 }}>
              {errorMessage}
            </Alert>
          )}

          {successMessage && (
            <Alert
              severity="success"
              variant="soft"
              onClose={() => setSuccessMessage('')}
              sx={{ mb: 4, borderRadius: 2 }}
            >
              {successMessage}
            </Alert>
          )}

          <FormProvider methods={methods} onSubmit={onSubmit}>
            <Stack spacing={2.5}>
              <Grid container spacing={2}>
                <Grid xs={12} sm={6}>
                  <RHFTextField name="fullName" label="Full Name" autoComplete="name" />
                </Grid>
                <Grid xs={12} sm={6}>
                  <RHFTextField
                    name="email"
                    label="Email Address"
                    autoComplete="email"
                    inputProps={{ inputMode: 'email', autoCapitalize: 'none', spellCheck: false }}
                  />
                </Grid>
              </Grid>

              <RHFTextField name="subject" label="Subject" />

              <RHFTextField
                name="message"
                multiline
                rows={4}
                label="Message"
              />

              <LoadingButton
                size="large"
                type="submit"
                variant="contained"
                color="primary"
                loading={isSubmitting}
                sx={{
                  mt: 1,
                  py: 1.5,
                  px: 6,
                  alignSelf: 'center',
                  borderRadius: 2,
                  fontWeight: 700,
                  boxShadow: (t) => t.customShadows?.primary || 'none',
                }}
              >
                Send Message
              </LoadingButton>
            </Stack>
          </FormProvider>
        </Grid>
      </Grid>
    </Card>
  );
}
