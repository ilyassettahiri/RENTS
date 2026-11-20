'use client';

import Stack from '@mui/material/Stack';
import { useTranslation } from 'react-i18next';
import { RHFTextField } from 'src/components/hook-form';

export default function TravelCheckOutShippingForm() {
  const { t } = useTranslation();

  return (
    <Stack spacing={5}>
      <div>
        <Stack spacing={2.5}>
          {/* Row 1: First Name & Last Name */}
          <Stack spacing={{ xs: 2.5, md: 2 }} direction={{ xs: 'column', md: 'row' }}>
            <RHFTextField name="billingAddress.firstName" label={t('FirstName')} autoComplete="given-name" />
            <RHFTextField name="billingAddress.lastName" label={t('LastName')} autoComplete="family-name" />
          </Stack>

          {/* Row 2: Age & Nationality (gender was removed: not needed to rent) */}
          <Stack spacing={{ xs: 2.5, md: 2 }} direction={{ xs: 'column', md: 'row' }}>
            <RHFTextField
              name="billingAddress.age"
              label={t('Age')}
              type="number"
              inputProps={{ min: 16, max: 100, inputMode: 'numeric' }}
            />

            <RHFTextField
              name="billingAddress.nationality"
              label={t('Nationality')}
              placeholder={t('e.g., French, British, Moroccan')}
            />
          </Stack>

          {/* Row 3: Phone */}
          <RHFTextField
            name="billingAddress.phoneNumber"
            label={t('PhoneNumber')}
            placeholder={t('e.g. +212 612 345 678')}
            // Phone keypad on mobile and browser autofill of the saved number.
            type="tel"
            autoComplete="tel"
            helperText={t('Include country code starting with +')}
          />

            <RHFTextField
              name="billingAddress.email"
              label={t('Email')}
              autoComplete="email"
              // inputMode (not type="email"): email keyboard without the browser's own validation bubble.
              inputProps={{ inputMode: 'email', autoCapitalize: 'none', spellCheck: false }}
            />




            <Stack spacing={{ xs: 2.5, md: 2 }} direction={{ xs: 'column', md: 'row' }}>
              <RHFTextField
                name="billingAddress.fullAddress"
                label={t('Hotel / Riad / Stay Name')}
                placeholder={t('e.g., Surf Oasis Riad Tamraght')}
                sx={{
                  flex: { xs: '1 1 auto', md: 6 } // 70% proportional layout weight on desktop
                }}
              />

              <RHFTextField
                name="billingAddress.city"
                label={`${t('City')} (${t('optional')})`}
                placeholder={t('e.g., Taghazout, Tamraght')}
                sx={{
                  flex: { xs: '1 1 auto', md: 4 } // 30% proportional layout weight on desktop
                }}
              />
            </Stack>

        </Stack>
      </div>
    </Stack>
  );
}
