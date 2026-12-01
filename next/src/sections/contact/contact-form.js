'use client';

import * as Yup from 'yup';
import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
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

import { contactStrings } from './contact-strings';

const urlPattern = /(https?:\/\/[^\s]+)/;

const contactSchema = (e) =>
  Yup.object().shape({
    fullName: Yup.string()
      .required(e.fullNameRequired)
      .max(255, e.fullNameMax)
      .test('no-url', e.fullNameUrl, (value) => !urlPattern.test(value)),
    email: Yup.string().required(e.emailRequired).email(e.emailInvalid).max(255, e.emailMax),
    subject: Yup.string()
      .required(e.subjectRequired)
      .max(255, e.subjectMax)
      .test('no-url', e.subjectUrl, (value) => !urlPattern.test(value)),
    message: Yup.string()
      .required(e.messageRequired)
      .max(1000, e.messageMax)
      .test('no-url', e.messageUrl, (value) => !urlPattern.test(value)),
  });

const defaultValues = {
  fullName: '',
  subject: '',
  email: '',
  message: '',
};

export default function ContactForm({ lang = 'en', title, subtitle, titleComponent = 'h1' }) {
  const theme = useTheme();
  const s = contactStrings(lang);
  const schema = useMemo(() => contactSchema(contactStrings(lang).errors), [lang]);
  const [successMessage, setSuccessMessage] = useState('');
  // a failed send used to show nothing (the visitor could think the message went through)
  const [errorMessage, setErrorMessage] = useState('');

  const methods = useForm({
    resolver: yupResolver(schema),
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
      setSuccessMessage(s.sent);
      setTimeout(() => setSuccessMessage(''), 8000);
    } catch (error) {
      const fieldError = error?.errors ? Object.values(error.errors).flat()[0] : null;
      setErrorMessage(
        fieldError?.detail || (typeof fieldError === 'string' ? fieldError : null) ||
          s.failed
      );
    }
  });

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 3, md: 5 },
        borderRadius: 3,
        border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
        boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.04)}`,
        bgcolor: 'background.paper',
      }}
    >
      <Grid container spacing={4} justifyContent="center">
        <Grid xs={12}>
          <Stack spacing={1} sx={{ mb: 4 }}>
            <Typography component={titleComponent} sx={{ fontWeight: 800, fontSize: { xs: 24, md: 30 }, lineHeight: 1.25 }}>
              {title || s.title}
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>
              {subtitle || s.subtitle}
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
                  <RHFTextField name="fullName" label={s.fullName} autoComplete="name" />
                </Grid>
                <Grid xs={12} sm={6}>
                  <RHFTextField
                    name="email"
                    label={s.email}
                    autoComplete="email"
                    inputProps={{ inputMode: 'email', autoCapitalize: 'none', spellCheck: false }}
                  />
                </Grid>
              </Grid>

              <RHFTextField name="subject" label={s.subject} />

              <RHFTextField
                name="message"
                multiline
                rows={6}
                label={s.message}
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
                  alignSelf: { xs: 'stretch', sm: 'flex-start' },
                  borderRadius: 2,
                  fontWeight: 700,
                  boxShadow: (t) => t.customShadows?.primary || 'none',
                }}
              >
                {s.send}
              </LoadingButton>
            </Stack>
          </FormProvider>
        </Grid>
      </Grid>
    </Card>
  );
}

ContactForm.propTypes = {
  lang: PropTypes.string,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  titleComponent: PropTypes.string,
};
