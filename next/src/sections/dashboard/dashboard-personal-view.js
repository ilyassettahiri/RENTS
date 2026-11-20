'use client';

import { useEffect, useMemo, useState } from 'react';
import * as Yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, Controller } from 'react-hook-form';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Link from '@mui/material/Link';
import { RouterLink } from 'src/routes/components';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import { alpha } from '@mui/material/styles';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { useBoolean } from 'src/hooks/use-boolean';
import Iconify from 'src/components/iconify';
import AuthService from 'src/services/auth-service';
import CrudService from 'src/services/cruds-service';
import FormProvider, { RHFSelect, RHFTextField } from 'src/components/hook-form';

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const URL_PATTERN = /(https?:\/\/[^\s]+)/;

export default function DashboardPersonalView() {
  const { t, i18n } = useTranslation();
  const currentLang = { value: i18n.language === 'fr' ? 'fr' : 'en' };
  const queryClient = useQueryClient();

  const passwordShow = useBoolean();
  const passwordStatus = useBoolean(); // Feedback banner state
  // Saving used to be silent (errors only went to the console)
  const [infoMessage, setInfoMessage] = useState(null);
  const [passwordError, setPasswordError] = useState('');

  // Fetch user profile via React Query
  const { data: rawUserData, isLoading: isUserLoading } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => AuthService.getProfile(),
  });

  const userData = useMemo(() => {
    if (!rawUserData?.data?.attributes) {
      return {
        firstName: '',
        lastName: '',
        emailAddress: '',
        phoneNumber: '',
        birthday: null,
        gender: 'Male',
        streetAddress: '',
        zipCode: '',
        city: '',
        country: 'Morocco',
      };
    }

    const attrs = rawUserData.data.attributes;
    return {
      id: rawUserData.data.id,
      firstName: attrs.first_name || attrs.firstName || '',
      lastName: attrs.last_name || attrs.lastName || '',
      emailAddress: attrs.email || '',
      profile_image: attrs.profile_image || '',
      phoneNumber: attrs.phone_number || attrs.phone || '',
      birthday: attrs.birthday ? new Date(attrs.birthday) : null,
      gender: attrs.gender || 'Male',
      streetAddress: attrs.address || '',
      zipCode: attrs.zip || '',
      city: attrs.city || '',
      country: attrs.country || 'Morocco',
    };
  }, [rawUserData]);

  // Validation Schemas
  const personalInfoSchema = Yup.object().shape({
    firstName: Yup.string()
      .required('First name is required')
      .max(255, 'First name cannot exceed 255 characters')
      .test('no-url', 'First name cannot contain a URL', (val) => !URL_PATTERN.test(val || '')),
    lastName: Yup.string()
      .required('Last name is required')
      .max(255, 'Last name cannot exceed 255 characters')
      .test('no-url', 'Last name cannot contain a URL', (val) => !URL_PATTERN.test(val || '')),
    emailAddress: Yup.string()
      .required('Email address is required')
      .email('Invalid email address')
      .max(255, 'Email address cannot exceed 255 characters'),
    phoneNumber: Yup.string()
            // "00212 6…" is the same as "+212 6…": accept it.
            .transform((value) => (typeof value === 'string' ? value.trim().replace(/^00(?=\d)/, '+') : value))
            .required('Phone number is required')
            .matches(
              /^\+[\d\s()-]{7,20}$/,
              'Add your country code, e.g. +212 612 345 678'
            )
            .test('digit-count', 'Phone number must contain between 8 and 15 digits', (value) => {
              if (!value) return false;
              const digitsOnly = value.replace(/\D/g, '');
              return digitsOnly.length >= 8 && digitsOnly.length <= 15;
            }),
    // optional: customers could not save a phone change without a birthday and a full address
    birthday: Yup.mixed().nullable(),
    gender: Yup.string().required('Gender is required').max(255),
    streetAddress: Yup.string()
      .max(255)
      .test('no-url', 'Street address cannot contain a URL', (val) => !URL_PATTERN.test(val || '')),
    city: Yup.string()
      .max(255)
      .test('no-url', 'City cannot contain a URL', (val) => !URL_PATTERN.test(val || '')),
    zipCode: Yup.string()
      .max(255)
      .test('no-url', 'Zip code cannot contain a URL', (val) => !URL_PATTERN.test(val || '')),
  });

  const passwordSchema = Yup.object().shape({
    oldPassword: Yup.string().required('Old password is required').max(255),
    newPassword: Yup.string().required('New password is required').max(255),
    confirmNewPassword: Yup.string()
      .oneOf([Yup.ref('newPassword'), null], 'Passwords must match')
      .required('Confirm new password is required')
      .max(255),
  });

  const personalInfoMethods = useForm({
    resolver: yupResolver(personalInfoSchema),
    defaultValues: userData,
  });

  const passwordMethods = useForm({
    resolver: yupResolver(passwordSchema),
    defaultValues: {
      oldPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  // Sync form defaults when profile query resolves
  useEffect(() => {
    if (userData && !isUserLoading) {
      personalInfoMethods.reset(userData);
    }
  }, [userData, isUserLoading, personalInfoMethods]);

  const onSubmitPersonalInfo = personalInfoMethods.handleSubmit(async (data) => {
    try {
      const payload = {
        ...data,
        birthday: data.birthday ? dayjs(data.birthday).format('YYYY-MM-DD') : null,
      };

      await CrudService.updateUser(payload, userData.id);
      await queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      setInfoMessage({ severity: 'success', text: t('Your details were saved.') });
    } catch (error) {
      const first = error?.errors ? Object.values(error.errors).flat()[0] : null;
      setInfoMessage({ severity: 'error', text: t(first || error?.message || 'Your details could not be saved. Please try again.') });
    }
  });

  const onSubmitPassword = passwordMethods.handleSubmit(async (data) => {
    setPasswordError('');
    try {
      await CrudService.updateUser(data, userData.id);
      passwordMethods.reset({
        oldPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
      passwordStatus.onTrue();
    } catch (error) {
      setPasswordError(t(error?.error || error?.message || 'The password could not be changed. Please try again.'));
    }
  });

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Stack spacing={4} sx={{ pb: 6 }}>
        {/* Section 1: Personal Details */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 4 },
            borderRadius: 3,
            border: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
            boxShadow: (theme) => `0 8px 24px -4px ${alpha(theme.palette.common.black, 0.04)}`,
            bgcolor: 'background.paper',
          }}
        >
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {t('Personal')}
            </Typography>

            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {t('Update your personal details and address information.')}
            </Typography>
          </Box>

          <Divider sx={{ borderStyle: 'dashed', mb: 3 }} />

          {infoMessage && (
            <Alert severity={infoMessage.severity} onClose={() => setInfoMessage(null)} sx={{ mb: 3, borderRadius: 2 }}>
              {infoMessage.text}
            </Alert>
          )}
          <FormProvider methods={personalInfoMethods} onSubmit={onSubmitPersonalInfo}>
            <Box
              rowGap={2.5}
              columnGap={2}
              display="grid"
              gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
            >
              <RHFTextField name="firstName" label={t('FirstName')} />
              <RHFTextField name="lastName" label={t('LastName')} />
              <RHFTextField name="emailAddress" label={t('EmailAddress')} />
              <RHFTextField name="phoneNumber" label={t('PhoneNumber')} />

              <Controller
                name="birthday"
                render={({ field, fieldState: { error } }) => (
                  <DatePicker
                    label={t('Birthday')}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        helperText: error?.message,
                        error: !!error?.message,
                      },
                    }}
                    {...field}
                    value={field.value}
                  />
                )}
              />

              <RHFSelect native name="gender" label={t('Gender')}>
                {GENDER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </RHFSelect>

              <RHFTextField name="streetAddress" label={t('StreetAddress')} />
              <RHFTextField name="zipCode" label={t('ZipCode')} />
              <RHFTextField name="city" label={t('City')} />
            </Box>

            <Box sx={{ textAlign: 'right', mt: 4 }}>
              <LoadingButton
                color="primary"
                size="large"
                type="submit"
                variant="contained"
                loading={personalInfoMethods.formState.isSubmitting}
                sx={{ borderRadius: 2, px: 4 }}
              >
                {t('SaveChanges')}
              </LoadingButton>
            </Box>
          </FormProvider>
        </Paper>

        {/* Section 2: Security & Change Password */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 4 },
            borderRadius: 3,
            border: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
            boxShadow: (theme) => `0 8px 24px -4px ${alpha(theme.palette.common.black, 0.04)}`,
            bgcolor: 'background.paper',
          }}
        >
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {t('ChangePassword')}
            </Typography>

            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {t('Ensure your account is using a strong password to stay secure.')}
            </Typography>
          </Box>

          <Divider sx={{ borderStyle: 'dashed', mb: 3 }} />

          {passwordStatus.value && (
            <Alert
              severity="success"
              onClose={() => passwordStatus.onFalse()}
              sx={{ mb: 3, borderRadius: 2 }}
            >
              {t('Password changed successfully!')}
            </Alert>
          )}

          {passwordError && (
            <Alert severity="error" onClose={() => setPasswordError('')} sx={{ mb: 3, borderRadius: 2 }}>
              {passwordError}
            </Alert>
          )}
          {/* accounts created by a guest booking never had a password */}
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            {t('Never set a password (you booked as a guest)?')}{' '}
            <Link component={RouterLink} href={`/${currentLang?.value === 'fr' ? 'fr' : 'en'}/auth/forgot-password`} sx={{ fontWeight: 600 }}>
              {t('Set it by email')}
            </Link>
          </Typography>
          <FormProvider methods={passwordMethods} onSubmit={onSubmitPassword}>
            <Stack spacing={2.5} sx={{ maxWidth: 600 }}>
              <RHFTextField
                name="oldPassword"
                label={t('OldPassword')}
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

              <RHFTextField
                name="newPassword"
                label={t('NewPassword')}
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

              <RHFTextField
                name="confirmNewPassword"
                label={t('ConfirmPassword')}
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
            </Stack>

            <Box sx={{ textAlign: 'right', mt: 4 }}>
              <LoadingButton
                color="primary"
                size="large"
                type="submit"
                variant="contained"
                loading={passwordMethods.formState.isSubmitting}
                sx={{ borderRadius: 2, px: 4 }}
              >
                {t('ChangePassword')}
              </LoadingButton>
            </Box>
          </FormProvider>
        </Paper>
      </Stack>
    </LocalizationProvider>
  );
}
